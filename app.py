import base64
import json
import os
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import create_engine

from fixtures import fixtures, groups
from score import score

load_dotenv()
app = FastAPI(title="EvalLens")
app.add_middleware(
    TrustedHostMiddleware, allowed_hosts=["localhost", "127.0.0.1", "testserver"]
)
engine = create_engine(
    "sqlite:///" + os.getenv("DB", "lens.db"), connect_args={"timeout": 15}
)


def now():
    return datetime.now(timezone.utc)


model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")


@app.middleware("http")
async def guard(request: Request, call_next):
    from starlette.responses import Response

    if request.method == "POST" and (
        request.headers.get("content-type", "").split(";")[0].strip().lower()
        != "application/json"
        or request.headers.get("sec-fetch-site", "same-origin") != "same-origin"
        or not request.headers.get("content-length", "").isdigit()
        or int(request.headers.get("content-length", 0)) > 12000000
    ):
        return Response(status_code=400)
    return await call_next(request)


class Case(BaseModel):
    model_config = ConfigDict(str_max_length=16000, str_strip_whitespace=True)
    title: str = Field(min_length=1, max_length=180)
    feature: str = Field(min_length=1)
    source: str = ""
    prompt: str = ""
    expected: str = ""
    reference: str = ""
    language: str = "English"
    criteria: str = ""
    priority: str = "Medium"
    steps: str = "Run and inspect output"
    tags: str = ""
    description: str = ""
    preconditions: str = ""
    threshold: float = Field(default=80, ge=0, le=100)
    review: bool = False
    alternative: str = ""
    tiles: int = Field(default=0, ge=0, le=5)
    media: str = Field(default="", max_length=5000000)

    @field_validator("media")
    @classmethod
    def valid(cls, v):
        if v:
            header, _, raw = v.partition(",")
            signature = {
                "data:image/png;base64": b"\x89PNG\r\n\x1a\n",
                "data:image/jpeg;base64": b"\xff\xd8\xff",
                "data:video/mp4;base64": b"ftyp",
            }.get(header)
            if not signature or base64.b64decode(raw, validate=True)[:12].find(
                signature
            ) not in (0, 4):
                raise ValueError("Invalid media")
        return v


class Run(Case):
    case: str = ""
    actual: str = ""
    model: str = Field(default="Manual", min_length=1)
    provider: Literal["Manual", "Replay", "Challenge", "Gemini"] = "Manual"
    weights: dict[str, int] = Field(default_factory=dict, max_length=10)
    auto: bool = False


class Bug(BaseModel):
    model_config = ConfigDict(str_max_length=16000)
    title: str = Field(min_length=1)
    description: str = ""
    severity: Literal["Low", "Medium", "High", "Critical"] = "Medium"
    status: Literal[
        "Open", "In Progress", "Retest", "Resolved", "Closed", "Reopened"
    ] = "Open"
    priority: str = "Medium"
    environment: str = "Local"
    resolution: str = ""
    attachment: str = Field(default="", max_length=5000000)
    _validate = field_validator("attachment")(Case.valid.__func__)


class Review(BaseModel):
    factual: str = "Unrated"
    contextual: str = "Unrated"
    grammar: str = "Unrated"
    relevance: str = "Unrated"
    completeness: str = "Unrated"
    translation: str = "Unrated"
    semantic: str = "Unrated"
    instructions: str = "Unrated"
    verdict: Literal["Pass", "Fail", "Needs Review"]
    comment: str = Field(min_length=1, max_length=2000)
    preference: int = Field(default=3, ge=1, le=5)


def put(c, kind, d, id=None, demo=False):
    if id is None:
        i = c.exec_driver_sql(
            "insert into records(kind,demo) values (?,?)", (kind, demo)
        ).lastrowid
        id = kind + "-" + str(i).zfill(4)
        c.exec_driver_sql("update records set code=? where id=?", (id, i))
    d = dict(d, id=id, demo=demo)
    c.exec_driver_sql(
        "insert into records(code,kind,demo,data) values (?,?,?,?) on conflict(code) do update set demo=excluded.demo,data=excluded.data",
        (id, kind, demo, json.dumps(d)),
    )
    return d


def get(c, id, kind):
    row = c.exec_driver_sql(
        "select data from records where code=? and kind=?", (id, kind)
    ).scalar()
    if not row:
        raise HTTPException(404, "Record unavailable")
    return json.loads(row)


def items(c, k):
    return [
        json.loads(x[0])
        for x in c.exec_driver_sql(
            "select data from records where kind=? order by id desc", (k,)
        )
    ]


def defect(c, r, demo=False):
    if r["status"] != "Fail":
        raise HTTPException(409, "Only failures can be filed")
    keys = [
        "case",
        "source",
        "expected",
        "actual",
        "model",
        "provider",
        "prompt",
        "reference",
    ]
    for b in items(c, "B"):
        if all(b.get(k) == r.get(k) for k in keys):
            return b if demo or not b["demo"] else put(c, "B", b, b["id"])
    t = r["created"] if demo else now().isoformat()
    return put(
        c,
        "B",
        dict(
            r,
            run=r["id"],
            status="Open",
            severity="High" if r["metrics"]["Numbers"] == 0 else "Medium",
            description=r["notes"],
            environment=r["provider"],
            resolution="",
            attachment="",
            created=t,
            updated=t,
        ),
        demo=demo,
    )


def record(c, d, demo=False):
    prior = (
        c.exec_driver_sql(
            """SELECT data FROM records WHERE kind='R'
        AND json_extract(data,'$.case')=? AND json_extract(data,'$.provider')=?
        AND json_extract(data,'$.model')=? ORDER BY id DESC LIMIT 1""",
            (d["case"], d["provider"], d["model"]),
        ).scalar()
        if d["case"]
        else None
    )
    previous = json.loads(prior) if prior else None
    d.update(score(d))
    d.update(
        previous=previous and previous["id"],
        regression=bool(
            previous and previous["status"] == "Pass" and d["status"] == "Fail"
        ),
    )
    r = put(c, "R", d, demo=demo)
    if d.get("auto") and r["status"] == "Fail":
        defect(c, r, demo)
    return r


def seed(c):
    c.exec_driver_sql("delete from records where demo=1")
    cases = []
    for i, d in enumerate(fixtures(), 1):
        id = f"T-{i:03}"
        if not c.exec_driver_sql("select 1 from records where code=?", (id,)).scalar():
            cases.append(
                put(
                    c,
                    "T",
                    dict(
                        Case(**d).model_dump(),
                        created=(now() - timedelta(days=30)).isoformat(),
                    ),
                    id,
                    True,
                )
            )
    for j in range(len(cases) * 2 + min(12, len(cases))):
        t = cases[(j * 31) % len(cases)] if len(cases) == 75 else cases[j % len(cases)]
        bad = (j * 17 % 37) < (11 - j // 18) or j == 2 * len(cases) + 1
        d = dict(
            t,
            case=t["id"],
            actual=t["alternative"] if bad else t["expected"],
            provider="Synthetic",
            model="Atlas 2" if len(cases) <= j < len(cases) * 2 else "Atlas 1",
            ms=380 + j * 71 % 880,
            created=(
                now() - timedelta(hours=(len(cases) * 2 + min(12, len(cases)) - j) * 2)
            ).isoformat(),
            auto=bad and j % 4 == 0,
        )
        r = record(c, d, True)
        if t["review"] and not bad:
            put(
                c,
                "R",
                dict(
                    r,
                    status="Pass",
                    human=dict(
                        comment="Demo review: the response matches the reference.",
                        preference=4,
                        verdict="Pass",
                    ),
                ),
                r["id"],
                True,
            )

    for i, b in enumerate(x for x in items(c, "B") if x["demo"]):
        b["status"] = [
            "Open",
            "In Progress",
            "Retest",
            "Open",
            "Closed",
            "Resolved",
            "Reopened",
        ][i % 7]
        if b["status"] in ["Resolved", "Closed"]:
            b["resolution"] = (
                "Demo retest: the corrected response matches the reference."
            )
        put(c, "B", b, b["id"], True)


def upgrade_demo_languages(c):
    if c.exec_driver_sql("pragma user_version").scalar() == 2:
        # Refresh only built-in examples. Keep user edits and their historical snapshots.
        replacements = {
            f"T-{i:03}": d for i, d in enumerate(fixtures(), 1) if 19 <= i <= 24
        }
        for kind in ("T", "R", "B"):
            for row in items(c, kind):
                case_id = row.get("case") or row.get("id")
                if (
                    not row.get("demo")
                    or case_id not in replacements
                    or row.get("language") not in {"Gujarati", "Marathi"}
                ):
                    continue
                wrong = row.get("actual") != row["expected"]
                row.update(replacements[case_id])
                if kind != "T":
                    row["actual"] = row["alternative"] if wrong else row["expected"]
                    result = score(row)
                    if kind == "B":
                        result.pop("status")
                        row["description"] = result["notes"]
                    row.update(result)
                put(c, kind, row, row["id"], True)
        c.exec_driver_sql("pragma user_version=3")


with engine.begin() as c:
    if not c.exec_driver_sql("pragma user_version").scalar():
        c.exec_driver_sql(
            "create table if not exists records(id integer primary key autoincrement,code text unique,kind text,demo integer,data text)"
        )
        seed(c)
        c.exec_driver_sql("pragma user_version=1")
    if c.exec_driver_sql("pragma user_version").scalar() == 1:
        c.exec_driver_sql("""CREATE INDEX IF NOT EXISTS history ON records
        (kind,json_extract(data,'$.case'),json_extract(data,'$.provider'),json_extract(data,'$.model'),id DESC)""")
        c.exec_driver_sql("pragma user_version=2")

    upgrade_demo_languages(c)


@app.get("/api")
def state():
    with engine.begin() as c:
        return dict(
            cases=items(c, "T"),
            runs=items(c, "R"),
            bugs=items(c, "B"),
            features=groups + ["Video"],
            gemini=model,
            configured=bool(os.getenv("GEMINI_API_KEY")),
        )


@app.post("/api/reset")
def reset():
    with engine.begin() as c:
        seed(c)


@app.post("/api/cases")
def add(rows: list[Case]):
    if not 1 <= len(rows) <= 500:
        raise HTTPException(422, "Import 1 to 500 cases")
    with engine.begin() as c:
        return [
            put(c, "T", dict(x.model_dump(), created=now().isoformat())) for x in rows
        ]


@app.post("/api/edit/{id}")
def edit(id: str, x: Case):
    with engine.begin() as c:
        return put(c, "T", dict(x.model_dump(), created=get(c, id, "T")["created"]), id)


@app.post("/api/delete/{id}")
def delete(id: str):
    with engine.begin() as c:
        get(c, id, "T")
        c.exec_driver_sql("delete from records where code=?", (id,))


def gemini(d):
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(409, "Set GEMINI_API_KEY and restart")
    from google import genai

    parts = [d["prompt"] + "\n" + d["source"]]
    if d["media"]:
        h, b = d["media"].split(",")
        parts.append(
            genai.types.Part.from_bytes(data=base64.b64decode(b), mime_type=h[5:-7])
        )
    with genai.Client(
        api_key=os.environ["GEMINI_API_KEY"],
        http_options={"timeout": 30000, "retry_options": {"attempts": 1}},
    ) as client:
        return client.models.generate_content(model=model, contents=parts).text


providers = {
    "Gemini": gemini,
    "Replay": lambda d: d["expected"],
    "Challenge": lambda d: d["alternative"] or "Unknown response",
    "Manual": lambda d: d["actual"],
}


@app.post("/api/run")
def run(x: Run):
    d = x.model_dump()
    if any(not 0 <= v <= 100 for v in x.weights.values()):
        raise HTTPException(422, "Weights must be 0–100")
    if x.case:
        with engine.begin() as c:
            get(c, x.case, "T")
    t = time.monotonic()
    try:
        d["actual"] = providers[x.provider](d)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            429 if getattr(e, "code", 0) == 429 else 502,
            "Provider unavailable, timed out or rate limited. Retry later.",
        )
    if x.provider == "Gemini" and (
        not isinstance(d["actual"], str)
        or not d["actual"].strip()
        or len(d["actual"]) > 16000
    ):
        raise HTTPException(
            502, "Provider returned an empty, invalid or oversized response"
        )
    if not d["actual"]:
        raise HTTPException(422, "Supply a response")
    if x.provider != "Manual":
        d["model"] = model if x.provider == "Gemini" else x.provider + " v1"
    d.update(
        created=now().isoformat(),
        ms=round(1000 * (time.monotonic() - t)) if x.provider == "Gemini" else None,
    )
    with engine.begin() as c:
        c.exec_driver_sql("begin immediate")
        return record(c, d)


@app.post("/api/file/{id}")
def file(id: str):
    with engine.begin() as c:
        c.exec_driver_sql("begin immediate")
        return defect(c, get(c, id, "R"))


@app.post("/api/bugs/{id}")
def update(id: str, x: Bug):
    with engine.begin() as c:
        return put(
            c,
            "B",
            dict(get(c, id, "B"), **x.model_dump(), updated=now().isoformat()),
            id,
        )


@app.post("/api/review/{id}")
def review(id: str, x: Review):
    with engine.begin() as c:
        r = get(c, id, "R")
        return put(
            c,
            "R",
            dict(
                r,
                human=x.model_dump(),
                original=r.get("original", r["status"]),
                status=x.verdict,
            ),
            id,
        )


@app.get("/api/docs")
def docs():
    guides = [
        "sample-test",
        "user-guide",
        "ai-evaluation-guidelines",
        "faq",
        "limitations",
        "installation",
        "roadmap",
    ]
    folder = Path(__file__).parent / "docs"
    return {
        name.replace("-", "_").upper(): (folder / f"{name}.md").read_text(
            encoding="utf8"
        )
        for name in guides
    }


app.mount("/", StaticFiles(directory="dist", html=True, check_dir=False))
