import React, { useEffect, useState as state, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ScanEye,
  LayoutDashboard,
  FlaskConical,
  Library,
  Play,
  ClipboardCheck,
  Bug,
  Columns2,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
  PanelLeft,
  Moon,
  Sun,
  ArrowRight,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import Analytics, { reports } from "./analytics";
import {
  Table,
  Fields,
  Select,
  Media,
  tile,
  levels,
  stages,
  download,
  parse,
} from "./ui";
const rubric =
  "factual contextual grammar relevance completeness translation semantic instructions".split(
    " ",
  );
const pages = [
  "Overview",
  "Playground",
  "Test library",
  "Test execution",
  "Results",
  "Defects",
  "Model comparison",
  "Reports",
  "Documentation",
  "Settings",
];
const icons = [
  LayoutDashboard,
  FlaskConical,
  Library,
  Play,
  ClipboardCheck,
  Bug,
  Columns2,
  ChartNoAxesCombined,
  BookOpen,
  Settings,
];
const route = () =>
  Math.max(0, pages.indexOf(location.hash.slice(1).replaceAll("%20", " ")));
const blank = {
  title: "New evaluation",
  feature: "Text generation",
  language: "English",
  threshold: 80,
  priority: "Medium",
  provider: "Manual",
  model: "Manual",
};
const unique = (a) => [...new Set(a)].sort();
async function api(path = "", data) {
  let res = await fetch(
    "/api" + path,
    data === undefined
      ? {}
      : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        },
  );
  if (!res.ok) {
    let d = await res.json().catch(() => ({}));
    throw Error(
      typeof d.detail === "string"
        ? d.detail
        : "Check required fields, lengths, media and numeric limits (" +
            res.status +
            ")",
    );
  }
  return res.json();
}
function App() {
  let [db, D] = state(),
    [p, P] = state(route),
    [small, S] = state(innerWidth < 1000),
    [dark, K] = state(localStorage.dark === "true"),
    [msg, M] = state(""),
    [f, F] = state({}),
    [t, T] = state(blank),
    [selected, A] = state([]),
    [provider, V] = state("Replay"),
    [busy, B] = state(""),
    cancel = useRef(false),
    [r, R] = state(),
    [bug, U] = state(),
    [board, H] = state(false),
    [human, J] = state({}),
    [docs, L] = state({}),
    [report, W] = state(reports[0]),
    [auto, Z] = state(false),
    [weights, Y] = state(JSON.parse(localStorage.weights || "{}")),
    [feature, G] = state(blank.feature),
    [pair, Q] = state([{ model: "Model A" }, { model: "Model B" }]),
    [comparison, C] = state([]),
    [sort, O] = state("id");
  function go(i) {
    if (innerWidth <= 760) S(true);
    if (route() !== i) history.pushState(null, "", "#" + pages[i]);
    P(i);
    F({});
    M("");
    R(null);
    U(null);
    scrollTo(0, 0);
  }
  async function refresh() {
    D(await api());
  }
  useEffect(() => {
    window.onhashchange = () => {
      if (route() !== p) {
        R(null);
        U(null);
        M("");
        P(route());
        F({});
      }
    };
  }, [p]);
  useEffect(() => {
    window.onunhandledrejection = (e) => {
      e.preventDefault();
      M(e.reason.message);
      scrollTo(0, 0);
    };
    refresh().catch((e) => M(e.message));
    api("/docs").then(L);
  }, []);
  if (!db)
    return (
      <section>
        {msg || "Loading evaluation history…"}
        {msg && <button onClick={() => location.reload()}>Retry</button>}
      </section>
    );
  let options = {
    feature: db.features,
    language: [
      ...new Set(
        ["English", "German", "French", "Polish", "Hindi", t.language].filter(
          Boolean,
        ),
      ),
    ],
    priority: ["Low", "Medium", "High"],
    provider: ["Manual", "Replay", "Challenge", "Gemini"],
    severity: levels,
    status: stages,
    verdict: ["Pass", "Fail", "Needs Review"],
  };
  let match = (x) =>
    (!f.q ||
      [x.title, x.id, x.case, x.source, x.tags, x.actual, x.notes]
        .join(" ")
        .toLowerCase()
        .includes(f.q.toLowerCase())) &&
    ["feature", "model", "language", "status"].every(
      (k) => !f[k] || x[k] === f[k],
    ) &&
    (!f.from || x.created >= f.from) &&
    (!f.to || x.created.slice(0, 10) <= f.to);
  let runs = db.runs.filter(match),
    bugs = db.bugs.filter(match),
    cases = db.cases
      .filter(
        (x) =>
          match({ ...x, created: f.from || x.created, model: f.model }) ||
          ([0, 7].includes(p) &&
            (!f.feature || x.feature === f.feature) &&
            (!f.language || x.language === f.language)),
      )
      .sort((a, b) => a[sort].localeCompare(b[sort]));
  let open = (x) => {
    go(4);
    R(x);
    J(x.human || { verdict: x.status, preference: 3, comment: "" });
  };
  let edit = (x) => {
    go(1);
    T(tile({ ...blank, ...x }));
  };
  async function mutate(path, x, message) {
    let result = await api(path, x);
    await refresh();
    M(message);
    return result;
  }
  async function save(copy = false) {
    let x = await mutate(
      t.id && !copy ? "/edit/" + t.id : "/cases",
      t.id && !copy ? t : [t],
      "Case saved",
    );
    if (route() === 1) go(2);
    M("Saved " + (x.id || x[0].id));
    T(blank);
  }
  async function execute(list, compare = false) {
    if (!list.length || busy) return;
    if (compare && list.some((x) => !x.actual?.trim()))
      throw Error("Enter every response before comparing");
    let live = list.filter((x) => x.provider === "Gemini");
    if (
      live.length &&
      !confirm(
        "Send prompts, sources and media to Google for " +
          live.length +
          " potentially billable calls?",
      )
    )
      return;
    cancel.current = false;
    M("");
    let done = [];
    try {
      for (let x of list) {
        if (cancel.current) break;
        B("Running " + (done.length + 1) + " of " + list.length);
        done.push(
          await api("/run", {
            ...tile(x),
            case: x.id || "",
            weights: weights[x.feature] || {},
            auto,
          }),
        );
      }
      if (compare) C(done);
      else if (done.length === 1 && p !== 3 && route() === p) open(done[0]);
      else
        M(
          done.length +
            " completed" +
            (cancel.current ? " · pending runs cancelled" : ""),
        );
    } finally {
      B("");
      await refresh();
    }
  }
  let batch = (a) => execute(a.map((x) => ({ ...x, provider })));
  let filter = (key, list, name) => (
    <Select
      name={name}
      all
      list={list}
      value={f[key]}
      set={(v) => F({ ...f, [key]: v })}
    />
  );
  let search = (
    <input
      aria-label="Search"
      placeholder="Search"
      value={f.q || ""}
      onChange={(e) => F({ ...f, q: e.target.value })}
    />
  );
  const guides = Object.values(docs).filter((text) =>
    text.toLowerCase().includes((f.q || "").trim().toLowerCase()),
  );
  let filters = (
    <div className="row filters">
      {[0, 7].includes(p) ? (
        <>
          {["from", "to"].map((k) => (
            <label key={k}>
              {k === "from" ? "From" : "To"}{" "}
              <input
                type="date"
                value={f[k] || ""}
                onChange={(e) => F({ ...f, [k]: e.target.value })}
              />
            </label>
          ))}
        </>
      ) : (
        search
      )}
      {filter("feature", db.features, "features")}
      {filter(
        "language",
        unique([
          ...options.language,
          ...db.cases
            .concat(db.runs, db.bugs)
            .map((x) => x.language)
            .filter(Boolean),
        ]),
        "languages",
      )}
      {![2, 3].includes(p) &&
        filter(
          "model",
          unique([...db.runs, ...db.bugs].map((x) => x.model)),
          "models",
        )}
      {[4, 5].includes(p) &&
        filter("status", p === 5 ? stages : options.verdict, "statuses")}
      <button onClick={() => F({})}>Clear</button>
    </div>
  );
  let autos = (
    <label>
      <input type="checkbox" checked={auto} onChange={() => Z(!auto)} /> File
      defects on failure
    </label>
  );
  let form = (
    <>
      <Fields
        data={t}
        set={T}
        options={options}
        keys="title feature language threshold prompt criteria"
      />
      <div className="three">
        <Fields data={t} set={T} keys="source expected actual" />
      </div>
      <Fields data={t} set={T} keys="reference review" />
      <p>
        A reference answer takes precedence over the expected result. Replay
        copies the expected result. Challenge supplies a test error.
      </p>
      <Media value={t.media} set={(media) => T({ ...t, media, tiles: 0 })} />
    </>
  );
  let result = (x) => (
    <section key={x.id}>
      <h2>
        {x.model} · {x.provider} · {x.status} · {x.score ?? "Unscored"}
      </h2>
      <p>
        {x.id} {x.case} {x.title} · {x.method} · Threshold {x.threshold} ·{" "}
        {x.ms ?? "—"} ms {x.regression ? " · Regression" : ""}
      </p>
      <div className="three">
        <div>
          Source<p>{x.source}</p>
        </div>
        <div>
          Reference<p>{x.reference || x.expected || "Unavailable"}</p>
        </div>
        <div>
          Actual
          <p>
            {x.actual
              .split(/(\s+)/)
              .map((w, i) =>
                (x.reference || x.expected).split(/\s+/).includes(w) ||
                !w.trim() ? (
                  w
                ) : (
                  <mark key={i}>{w}</mark>
                ),
              )}
          </p>
        </div>
      </div>
      <Media value={tile(x).media} />
      <p>{x.notes}</p>
      <p>
        {x.prompt && <>Prompt: {x.prompt}</>}{" "}
        {x.reference && <>Expected: {x.expected}</>}
      </p>
      <div className="metrics">
        {Object.entries(x.metrics).map(([k, v]) => (
          <span key={k}>
            {k} <b>{v ?? "N/A"}</b> {x.used[k] ? "× " + x.used[k] : "excluded"}
          </span>
        ))}
      </div>
      <p>
        {x.criteria}{" "}
        {x.human
          ? " · " +
            x.human.verdict +
            " · " +
            x.human.preference +
            "/5 · " +
            x.human.comment
          : "Awaiting review"}
      </p>
      {x.human && (
        <p>
          {rubric.map((k) => k + " " + (x.human[k] || "Unrated")).join(" / ")}
        </p>
      )}
      {p !== 4 && <button onClick={() => open(x)}>Review</button>}
    </section>
  );
  let latest = cases.filter(
    (x) => db.runs.find((y) => y.case === x.id)?.status === "Fail",
  );
  let weightsFor = weights[feature] || {
    "ROUGE-1 F1": 4,
    Coverage: 2,
    Numbers: 4,
    chrF: feature === "Translation" ? 4 : 1,
  };
  return (
    <div className={(dark ? "dark " : "") + (small ? "compact" : "")} id="app">
      <aside aria-label="Workspace navigation">
        <div className="brand">
          <ScanEye />
          <span>EvalLens</span>
        </div>
        {pages.map((name, i) => {
          let Icon = icons[i];
          return (
            <React.Fragment key={name}>
              {[1, 6, 8].includes(i) && <hr />}
              <a
                href={"#" + name}
                title={name}
                aria-label={name}
                aria-current={p === i ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  go(i);
                }}
              >
                <Icon />
                <span>{name}</span>
              </a>
            </React.Fragment>
          );
        })}
        <footer>
          <span>
            Local workspace
            <br />
            SQLite
          </span>
        </footer>
      </aside>
      <main>
        <header>
          <button
            aria-expanded={!small}
            aria-label="Toggle navigation"
            onClick={() => S(!small)}
          >
            <PanelLeft />
          </button>{" "}
          <span className="crumb">Workspace /</span> <b>{pages[p]}</b>
          <span className="ml-auto">Synthetic data included</span>
          <button
            aria-label="Theme"
            onClick={() => {
              localStorage.dark = !dark;
              K(!dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
        </header>
        <article>
          <div className="row heading">
            <h1>{pages[p]}</h1>
            {p === 0 && (
              <button className="primary ml-auto" onClick={() => go(3)}>
                <Play /> Run tests
              </button>
            )}
          </div>
          {msg && (
            <div role="status" onClick={() => M("")}>
              {msg}
            </div>
          )}
          {busy && (
            <div role="status">
              {busy}{" "}
              <button onClick={() => (cancel.current = true)}>
                Cancel pending
              </button>
            </div>
          )}
          {[0, 2, 3, 4, 5, 7].includes(p) && !r && !bug && filters}
          {p === 7 && (
            <Select name="Report" value={report} set={W} list={reports} />
          )}
          {[0, 7].includes(p) && (
            <Analytics
              {...{ cases, runs, bugs, open }}
              report={p === 7 ? report : null}
            />
          )}
          {p === 1 && (
            <section>
              <h2>{t.id || "Evaluate a response"}</h2>
              {form}
              <Fields
                data={t}
                set={T}
                options={options}
                keys={t.provider === "Manual" ? "provider model" : "provider"}
              />
              <details>
                <summary>Test case details</summary>
                <Fields
                  data={t}
                  set={T}
                  options={options}
                  keys="description preconditions steps priority tags alternative"
                />
              </details>
              <div className="row">
                <button
                  className="primary"
                  disabled={!!busy}
                  onClick={() => execute([t])}
                >
                  Evaluate
                </button>
                <button onClick={() => save()}>
                  {t.id ? "Update case" : "Save as case"}
                </button>
                {t.id && <button onClick={() => save(true)}>Save copy</button>}
                {autos}
                <button onClick={() => confirm("Clear form?") && T(blank)}>
                  Clear form
                </button>
              </div>
            </section>
          )}
          {[2, 3].includes(p) && (
            <section>
              <div className="row">
                <h2>
                  {cases.length} {cases.length === 1 ? "case" : "cases"}
                </h2>
                <Select
                  name="Sort"
                  list={["id", "title", "feature", "language", "priority"]}
                  value={sort}
                  set={O}
                />
                {p === 2 ? (
                  <>
                    <button className="primary" onClick={() => edit(blank)}>
                      New case
                    </button>
                    {["CSV", "JSON"].map((k) => (
                      <button
                        key={k}
                        disabled={!cases.length}
                        onClick={() => download(cases, k, "cases")}
                      >
                        Export {k}
                      </button>
                    ))}
                    <label>
                      Import{" "}
                      <input
                        type="file"
                        accept=".csv,.json"
                        onChange={async (e) => {
                          let file = e.target.files[0];
                          if (!file) return;
                          if (file.size > 8000000)
                            throw Error("Use files below 8 MB");
                          let a = parse(
                            await file.text(),
                            /\.csv$/i.test(file.name),
                          );
                          if (confirm("Add " + a.length + " cases?"))
                            await mutate("/cases", a, "Imported " + a.length);
                        }}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <Select
                      name="Provider"
                      list={options.provider.slice(1)}
                      value={provider}
                      set={V}
                    />
                    {autos}
                    <button
                      className="primary"
                      disabled={!!busy || !selected.length}
                      onClick={() =>
                        batch(db.cases.filter((x) => selected.includes(x.id)))
                      }
                    >
                      Run selected ({selected.length})
                    </button>
                    <button disabled={!!busy} onClick={() => batch(db.cases)}>
                      Full suite
                    </button>
                    <button
                      disabled={
                        !!busy ||
                        !cases.some((x) => x.tags.includes("regression"))
                      }
                      onClick={() =>
                        batch(
                          cases.filter((x) => x.tags.includes("regression")),
                        )
                      }
                    >
                      Regression suite
                    </button>
                    <button
                      disabled={!!busy || !latest.length}
                      onClick={() => batch(latest)}
                    >
                      Retry failed ({latest.length})
                    </button>
                  </>
                )}
              </div>
              <Table
                key={JSON.stringify([p, f, sort])}
                rows={cases}
                cols="id title feature language priority"
                check={
                  p === 3
                    ? (x) => (
                        <input
                          aria-label={x.title}
                          type="checkbox"
                          checked={selected.includes(x.id)}
                          onChange={(e) =>
                            A(
                              e.target.checked
                                ? [...selected, x.id]
                                : selected.filter((i) => i !== x.id),
                            )
                          }
                        />
                      )
                    : null
                }
                action={(x) =>
                  p === 2 ? (
                    <>
                      <button onClick={() => edit(x)}>Edit</button>
                      <button
                        onClick={() =>
                          mutate(
                            "/cases",
                            [{ ...x, title: x.title + " copy" }],
                            "Duplicated",
                          )
                        }
                      >
                        Copy
                      </button>
                      <button
                        onClick={() => {
                          go(4);
                          F({ q: x.id });
                        }}
                      >
                        History
                      </button>
                      <button
                        onClick={() =>
                          confirm(
                            "Delete " + x.id + "? Run history will be kept.",
                          ) && mutate("/delete/" + x.id, {}, "Deleted")
                        }
                      >
                        Delete
                      </button>
                    </>
                  ) : (
                    <button disabled={!!busy} onClick={() => batch([x])}>
                      Run
                    </button>
                  )
                }
              />
            </section>
          )}
          {p === 4 &&
            (r ? (
              <>
                <button onClick={() => R(null)}>All results</button>
                {result(r)}
                <section>
                  <h2>Human assessment</h2>
                  <p>
                    Rate each applicable criterion, choose a preference from 1
                    to 5 and explain the verdict.
                  </p>
                  <Fields
                    data={human}
                    set={J}
                    options={{
                      ...options,
                      ...Object.fromEntries(
                        rubric.map((k) => [
                          k,
                          ["Unrated", "Pass", "Fail", "Uncertain", "N/A"],
                        ]),
                      ),
                    }}
                    keys={"verdict preference " + rubric.join(" ") + " comment"}
                  />
                  <div className="row">
                    <button
                      onClick={async () =>
                        R(
                          await mutate(
                            "/review/" + r.id,
                            human,
                            "Review saved",
                          ),
                        )
                      }
                    >
                      Save review (1–5)
                    </button>
                    {r.status === "Fail" && (
                      <button
                        onClick={async () => {
                          let x = await api("/file/" + r.id, {});
                          await refresh();
                          go(5);
                          U(x);
                        }}
                      >
                        File defect
                      </button>
                    )}
                    <button
                      onClick={() =>
                        edit({ ...r, id: undefined, provider: "Manual" })
                      }
                    >
                      Copy to playground
                    </button>
                  </div>
                </section>
                {db.runs.filter((x) => x.id === r.previous).map(result)}
              </>
            ) : (
              <section>
                <Table
                  key={JSON.stringify([p, f, sort])}
                  rows={runs.map((x) => ({
                    ...x,
                    change: x.regression
                      ? "Regression"
                      : x.human
                        ? "Reviewed"
                        : "—",
                  }))}
                  cols="case title provider model status score change created"
                  action={(x) => (
                    <button onClick={() => open(x)}>Inspect</button>
                  )}
                />
              </section>
            ))}
          {p === 5 && (
            <section>
              {bug ? (
                <>
                  <h2>
                    {bug.id} · {bug.case} · {bug.feature} · {bug.model}
                  </h2>
                  <p>
                    {bug.created} · Updated {bug.updated}
                  </p>
                  <p>
                    {bug.steps} · {bug.prompt} · {bug.source}
                  </p>
                  <p>
                    Expected {bug.expected} · Actual {bug.actual}
                  </p>
                  <Fields
                    data={bug}
                    set={U}
                    options={options}
                    keys="title status severity priority environment description resolution"
                  />
                  <Media
                    value={bug.attachment}
                    set={(attachment) => U({ ...bug, attachment })}
                  />
                  <div className="row">
                    <button
                      className="primary"
                      onClick={async () => {
                        await mutate("/bugs/" + bug.id, bug, "Defect updated");
                        U(null);
                      }}
                    >
                      Save defect
                    </button>
                    <button onClick={() => U(null)}>Back</button>
                  </div>
                </>
              ) : (
                <>
                  <button onClick={() => H(!board)}>
                    {board ? "Table" : "Kanban"}
                  </button>
                  {board ? (
                    <div className="lanes">
                      {stages.map((s) => (
                        <div className="lane" key={s}>
                          <h2>{s}</h2>
                          {bugs
                            .filter((x) => x.status === s)
                            .map((x) => (
                              <button
                                className="w-full my-2"
                                key={x.id}
                                onClick={() => U(x)}
                              >
                                <small>{x.id}</small>
                                {x.title}
                                <small>{x.severity}</small>
                              </button>
                            ))}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Table
                      key={JSON.stringify([p, f, sort])}
                      rows={bugs}
                      cols="id title case severity priority status model"
                      action={(x) => (
                        <button onClick={() => U(x)}>Manage</button>
                      )}
                    />
                  )}
                </>
              )}
            </section>
          )}
          {p === 6 && (
            <>
              <section>
                <Fields
                  data={t}
                  set={T}
                  options={options}
                  keys="title feature language threshold prompt criteria source expected reference"
                />
                {pair.map((x, i) => (
                  <Fields
                    key={i}
                    data={x}
                    set={(v) => Q(pair.map((y, j) => (j === i ? v : y)))}
                    keys="model actual"
                  />
                ))}
                <div className="row">
                  <button
                    onClick={() =>
                      Q([...pair, { model: "Model " + (pair.length + 1) }])
                    }
                  >
                    Add response
                  </button>
                  <button
                    className="primary"
                    disabled={!!busy}
                    onClick={() =>
                      execute(
                        pair.map((x) => ({
                          ...t,
                          actual: "",
                          ...x,
                          provider: "Manual",
                        })),
                        true,
                      )
                    }
                  >
                    Compare
                  </button>
                </div>
              </section>
              <div className="plots comparison">
                {comparison.map((x) =>
                  result(db.runs.find((y) => y.id === x.id) || x),
                )}
              </div>
              <section>
                <h2>Saved pairs</h2>
                <p>
                  Compare saved outputs with matching inputs and references.
                  Review scores alongside their recorded weights.
                </p>
                {db.runs
                  .filter((x) =>
                    db.runs.some(
                      (y) =>
                        x.source === y.source &&
                        x.prompt === y.prompt &&
                        x.model !== y.model &&
                        x.expected === y.expected &&
                        x.feature === y.feature &&
                        x.criteria === y.criteria &&
                        x.reference === y.reference,
                    ),
                  )
                  .filter(
                    (x, i, a) =>
                      a.findIndex((y) => y.source === x.source) === i,
                  )
                  .map((x) => (
                    <button
                      className="m-1"
                      key={x.id}
                      onClick={() => {
                        C(
                          db.runs.filter(
                            (y) =>
                              y.prompt === x.prompt &&
                              y.source === x.source &&
                              y.expected === x.expected &&
                              x.feature === y.feature &&
                              x.criteria === y.criteria &&
                              x.reference === y.reference,
                          ),
                        );
                        scrollTo(0, 0);
                      }}
                    >
                      {x.title}
                      <ArrowRight />
                    </button>
                  ))}
              </section>
            </>
          )}
          {p === 8 && (
            <>
              {search}
              {!guides.length && (
                <p>No matching guides. Try “translation” or “weights”.</p>
              )}
              {guides.map((text) => {
                const [title, ...lines] = text.split("\n");
                return (
                  <section key={title}>
                    <details open={!!f.q}>
                      <summary>{title.replace(/^# /, "")}</summary>
                      {lines.map((line, i) =>
                        line.startsWith("## ") ? (
                          <h2 key={i}>{line.slice(3)}</h2>
                        ) : line.startsWith("```") || !line ? null : (
                          <p key={i}>{line.replace(/^- /, "• ")}</p>
                        ),
                      )}
                    </details>
                  </section>
                );
              })}
            </>
          )}
          {p === 9 && (
            <>
              <section>
                <h2>Feature weights</h2>
                <Select
                  name="Feature"
                  list={db.features}
                  value={feature}
                  set={G}
                />
                <div className="fields">
                  {[
                    "Exact",
                    "Normalized",
                    "Coverage",
                    "ROUGE-1 F1",
                    "chrF",
                    "Numbers",
                    "Names",
                    "Character F1",
                  ].map((k) => (
                    <label key={k}>
                      {k}
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={weightsFor[k] || 0}
                        onChange={(e) => {
                          let v = {
                            ...weights,
                            [feature]: {
                              ...weightsFor,
                              [k]: Math.min(
                                100,
                                Math.max(0, Math.floor(+e.target.value)),
                              ),
                            },
                          };
                          Y(v);
                          localStorage.weights = JSON.stringify(v);
                        }}
                      />
                    </label>
                  ))}
                </div>
                <p>
                  Saved in this browser. Zero excludes a metric. Numeric
                  differences still flag failures.
                </p>
              </section>
              <section>
                <h2>Gemini · {db.gemini}</h2>
                <p>
                  {db.configured ? "Key configured" : "No key configured"} ·
                  Live calls require confirmation
                </p>
                <a href="/docs">API reference</a>
              </section>
              <section>
                <h2>Demo records</h2>
                <p>
                  Resetting the demo keeps your cases, edits and run history.
                </p>
                <button
                  onClick={() =>
                    confirm("Restore the original demo data?") &&
                    mutate("/reset", {}, "Demo reset")
                  }
                >
                  Reset demo
                </button>
              </section>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
