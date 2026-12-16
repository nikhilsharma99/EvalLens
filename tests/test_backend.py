import os
import tempfile
from collections import Counter
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from fixtures import fixtures
from score import numbers, score

folder = tempfile.TemporaryDirectory()
os.environ["DB"] = str(Path(folder.name) / "tests.db")
import app  # noqa: E402

client = TestClient(app.app)
post = client.post
base = dict(
    title="Hotel", feature="Translation", expected="Berlin €50", actual="Berlin €50"
)


@pytest.mark.parametrize(
    "x,y",
    [
        ("Hello", "HELLO"),
        ("  one two", "one   two"),
        ("Straße", "STRASSE"),
        ("Café", "Cafe\u0301"),
        ("दो", "दो"),
        ("કેમ છો", "કેમ  છો"),
        ("मी आले", "मी आले"),
        ("Hello!", "hello !"),
    ],
)
def test_normalized(x, y):
    r = score(dict(expected=x, actual=y))
    assert r["status"] == "Pass" and r["metrics"]["Normalized"] == 100
    assert r["metrics"]["Exact"] == 100 * (x == y)


@pytest.mark.parametrize(
    "x,y",
    [
        ("€4", "$4"),
        ("5 USD", "5 EUR"),
        ("18:00", "18:10"),
        ("3.50", "350"),
        ("12/05", "05/12"),
        ("1,000", "1000"),
        ("₹50", "50"),
        ("1 1", "1"),
        ("GBP", "INR"),
        ("0", ""),
        ("", "5"),
        ("42", "24"),
    ],
)
def test_quantity(x, y):
    assert numbers(x) != numbers(y)
    assert (
        score(dict(expected="a " + x, actual="a " + y, threshold=0))["status"] == "Fail"
    )


@pytest.mark.parametrize("d", list(fixtures())[10:25], ids=lambda d: d["title"])
def test_translation(d):
    wrong = score(dict(d, actual=d["alternative"]))
    assert wrong["metrics"]["chrF"] < 100 and wrong["status"] != "Pass"
    assert score(dict(d, actual=d["expected"]))["metrics"]["chrF"] == 100


def test_weights():
    assert (
        score(dict(base, actual="berlin €50", weights={"Exact": 1, "Normalized": 3}))[
            "score"
        ]
        == 75
    )


def test_missing():
    r = score(dict(actual="x"))
    assert r["status"] == "Needs Review" and r["score"] is None


def test_review():
    assert score(dict(base, review=True))["status"] == "Needs Review"


def test_no_weights():
    assert score(dict(base, weights={"Numbers": 0}))["score"] is None


def test_rouge():
    assert score(dict(expected="a a b", actual="a"))["metrics"]["ROUGE-1 F1"] == 50


def test_no_reference_override():
    assert score(dict(base, reference="Paris €90"))["status"] == "Fail"


def test_fixture_mix():
    for case in fixtures():
        assert case["alternative"] and case["alternative"] != case["expected"]
        assert case["alternative"] != "Unknown response"
        assert score(dict(case, actual=case["alternative"]))["status"] != "Pass"
        if case["feature"] == "Instruction following":
            assert score(dict(case, actual=case["expected"]))["status"] == "Pass"
    assert list(Counter(x["feature"] for x in fixtures()).values()) == [
        10,
        15,
        10,
        10,
        10,
        5,
        5,
        5,
        5,
    ]


def test_dashboard():
    d = client.get("/api").json()
    assert (
        len(d["runs"]) >= 150 and d["bugs"] and any(x.get("human") for x in d["runs"])
    )


@pytest.mark.parametrize(
    "change",
    [
        {"title": ""},
        {"feature": ""},
        {"threshold": 101},
        {"threshold": -1},
        {"media": "data:image/png;base64,YnVn"},
        {"media": "file:///abc"},
        {"tiles": 6},
        {"priority": "x" * 16001},
    ],
)
def test_invalid_case(change):
    assert post("/api/cases", json=[base, base | change]).status_code == 422


def test_empty_import():
    assert post("/api/cases", json=[]).status_code == 422


def test_crud():
    id = post("/api/cases", json=[base]).json()[0]["id"]
    assert (
        post("/api/edit/" + id, json=base | {"title": "Updated"}).json()["title"]
        == "Updated"
    )
    app.engine.dispose()
    assert any(
        x["id"] == id and x["title"] == "Updated"
        for x in client.get("/api").json()["cases"]
    )
    assert post("/api/delete/" + id, json={}).is_success
    assert post("/api/delete/" + id, json={}).status_code == 404


@pytest.mark.parametrize(
    "provider,status", [("Manual", "Pass"), ("Replay", "Pass"), ("Challenge", "Fail")]
)
def test_provider(provider, status):
    assert (
        post("/api/run", json=base | dict(provider=provider)).json()["status"] == status
    )


@pytest.mark.parametrize(
    "change,code",
    [
        ({"case": "missing"}, 404),
        ({"actual": ""}, 422),
        ({"weights": {"Numbers": -1}}, 422),
        ({"provider": "Fake"}, 422),
        ({"weights": {"Exact": 101}}, 422),
    ],
)
def test_bad_run(change, code):
    assert post("/api/run", json=base | change).status_code == code


def test_regression():
    d = base | dict(case="T-001")
    one = post("/api/run", json=d).json()
    assert post("/api/file/" + one["id"], json={}).status_code == 409
    two = post("/api/run", json=d | dict(actual="Paris €2", auto=True)).json()
    assert two["regression"] and two["previous"] == one["id"]
    url = "/api/file/" + two["id"]
    bug = post(url, json={}).json()
    assert post(url, json={}).json() == bug
    assert (
        post("/api/bugs/" + bug["id"], json=bug | dict(status="Closed")).json()[
            "status"
        ]
        == "Closed"
    )
    assert (
        post(
            "/api/review/" + two["id"], json=dict(verdict="Pass", comment="override")
        ).json()["original"]
        == "Fail"
    )


def test_key(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    assert post("/api/run", json=base | dict(provider="Gemini")).status_code == 409


@pytest.mark.parametrize("code", [429, 502])
def test_timeout(monkeypatch, code):
    def fail(d):
        err = TimeoutError()
        if code == 429:
            err.code = 429
        raise err

    monkeypatch.setitem(app.providers, "Gemini", fail)
    assert post("/api/run", json=base | dict(provider="Gemini")).status_code == code


def test_guard():
    assert (
        post(
            "/api/reset", json={}, headers={"Sec-Fetch-Site": "cross-site"}
        ).status_code
        == 400
    )


def test_reset():
    id = post("/api/cases", json=[base]).json()[0]["id"]
    post("/api/reset", json={})
    assert id in [x["id"] for x in client.get("/api").json()["cases"]]


def test_docs():
    guides = client.get("/api/docs").json()
    assert {
        "USER_GUIDE",
        "FAQ",
        "AI_EVALUATION_GUIDELINES",
        "INSTALLATION",
        "LIMITATIONS",
    } <= guides.keys()
    assert "ROADMAP" in guides and "SAMPLE_TEST" in guides
    assert "TASKS" not in guides
    assert all(text.startswith("# ") for text in guides.values())


def teardown_module():
    app.engine.dispose()
    folder.cleanup()


@pytest.mark.parametrize("answer", [None, "  ", {}, ["answer"], "a" * 16001])
def test_bad_candidate_never_saved(monkeypatch, answer):
    before = len(app.state()["runs"])
    monkeypatch.setitem(app.providers, "Gemini", lambda _: answer)
    assert post("/api/run", json=base | dict(provider="Gemini")).status_code == 502
    assert len(app.state()["runs"]) == before


@pytest.mark.parametrize(
    "expected,actual",
    [
        ("-8 degrees", "8 degrees"),
        ("EUR -20", "EUR 20"),
        ("Anna arrived", "Ana arrived"),
        ("Train cancelled", "Train not cancelled"),
        ("Meeting Monday", "Meeting Monday at the station"),
        ("Milk and bread", "Milk"),
        ("3 red tiles", "3 blue tiles"),
        ("YES", "YES plus explanation"),
        ("Paris", "Berlin"),
        ("Turn left", "Turn right"),
        ("Summary", "Word " * 3000),
    ],
)
def test_wrong_or_unsupported_claims(expected, actual):
    d = dict(expected=expected, actual=actual)
    r = score(d)
    assert r == score(d) and r["status"] != "Pass" and r["notes"]
    if "-" in expected:
        assert r["metrics"]["Numbers"] == 0


def test_migration_integrity():
    with app.engine.connect() as c:
        assert c.exec_driver_sql("pragma user_version").scalar() == 3
        assert c.exec_driver_sql("pragma integrity_check").scalar() == "ok"
        assert "history" in [
            x[1] for x in c.exec_driver_sql("pragma index_list(records)")
        ]


def test_demo_reset_retains_edits():
    post("/api/edit/T-005", json=base | dict(title="Edited itinerary"))
    post("/api/reset", json={})
    assert (
        next(t for t in app.state()["cases"] if t["id"] == "T-005")["title"]
        == "Edited itinerary"
    )


def test_upgrade_existing_database_and_restart(tmp_path):
    import sqlite3
    import subprocess
    import sys

    db = tmp_path / "legacy.db"
    with sqlite3.connect(db) as c:
        c.execute(
            "create table records(id integer primary key autoincrement,code text unique,kind text,demo integer,data text)"
        )
        c.execute("pragma user_version=1")
        c.execute(
            "insert into records(code,kind,demo,data) values('T-own','T',0,?)",
            ('{"title":"keep me"}',),
        )
    c.close()
    for _ in range(2):
        subprocess.run(
            [
                sys.executable,
                "-c",
                "import app;assert app.state()['cases']==[dict(title='keep me')];app.engine.dispose()",
            ],
            env=dict(os.environ, DB=str(db)),
            check=True,
        )
    with sqlite3.connect(db) as c:
        assert c.execute("pragma user_version").fetchone() == (3,)
    c.close()


def test_language_inventory():
    cases = list(fixtures())
    assert {x["language"] for x in cases} == {
        "English",
        "German",
        "French",
        "Polish",
        "Hindi",
    }
    for language in ["French", "Polish"]:
        samples = [x for x in cases if x["language"] == language]
        assert len(samples) == 3
        assert all(
            score(dict(x, actual=x["expected"]))["status"] == "Pass" for x in samples
        )
        assert all(
            score(dict(x, actual=x["alternative"]))["status"] != "Pass" for x in samples
        )


def test_polish_currency():
    assert (
        score(
            dict(
                expected="Zwrot wynosi 90 zł.", actual="Zwrot wynosi 90 €.", threshold=0
            )
        )["status"]
        == "Fail"
    )


def test_upgrade_only_replaces_demo_snapshots():
    with app.engine.connect() as c:
        c.exec_driver_sql("begin")
        try:
            c.exec_driver_sql("pragma user_version=2")
            old = dict(base, language="Gujarati", case="T-020", actual="wrong")
            for kind in ("T", "R", "B"):
                app.put(c, kind, dict(old, status="Open"), kind + "-example", True)
            app.put(c, "T", old, "T-020", False)
            app.upgrade_demo_languages(c)
            assert app.get(c, "T-020", "T")["language"] == "Gujarati"
            assert app.get(c, "T-example", "T")["language"] == "French"
            assert app.get(c, "R-example", "R")["status"] == "Fail"
            ticket = app.get(c, "B-example", "B")
            assert ticket["status"] == "Open" and ticket["language"] == "French"
            assert ticket["metrics"]["Numbers"] == 0
        finally:
            c.rollback()
