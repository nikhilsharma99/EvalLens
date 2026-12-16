import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Table, levels, download } from "./ui";
const count = (a, s) => a.filter((r) => r.status === s).length;
export function avg(a, k) {
  let values = a.map((x) => x[k]).filter((x) => typeof x === "number");
  return values.length
    ? Math.round(values.reduce((a, b) => a + b) / values.length)
    : null;
}
const group = (a, k) =>
  [...new Set(a.map(k))].map((x) => [x, a.filter((r) => k(r) === x)]);
export const reports = [
  "Test execution",
  "AI quality",
  "Defect summary",
  "Regression testing",
  "Model comparison",
  "Release readiness",
];
export default function Analytics({ runs, bugs, cases, open, report }) {
  let pass = count(runs, "Pass"),
    fail = count(runs, "Fail"),
    review = count(runs, "Needs Review"),
    active = bugs.filter((b) => !["Closed", "Resolved"].includes(b.status)),
    critical = active.filter((b) => b.severity === "Critical").length;
  let data = group(runs, (r) => r.created.slice(0, 10))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, a]) => ({ date: date.slice(5), Quality: avg(a, "score") }));
  let features = group(runs, (r) => r.feature)
    .map(([k, a]) => [k, avg(a, "score")])
    .sort((a, b) => b[1] - a[1]);
  let rows =
    report === reports[2]
      ? bugs
      : report === reports[3]
        ? runs.filter((r) => r.previous)
        : report === reports[4]
          ? runs.filter((r) =>
              runs.some(
                (x) =>
                  x.source === r.source &&
                  x.prompt === r.prompt &&
                  x.expected === r.expected &&
                  x.reference === r.reference &&
                  x.feature === r.feature &&
                  x.criteria === r.criteria &&
                  x.model !== r.model,
              ),
            )
          : runs;
  let summary =
    runs.length +
    " runs · " +
    pass +
    " passed · " +
    fail +
    " failed · " +
    review +
    " need review · " +
    active.length +
    " active defects · " +
    runs.filter((r) => r.regression).length +
    " regressions";
  let method =
    "Scores measure overlap with the reference and flag changed quantities. Reviewers assess facts and fluency. Synthetic, Replay and Challenge runs are simulated. Latency averages exclude missing times.";
  let cols = "case title model provider score status created";
  return (
    <>
      {report && (
        <section>
          <h2>{report} report</h2>
          <p>{summary}</p>
          <p>{method}</p>
          {report === reports[5] && (
            <h2>
              {!runs.length || fail || review || active.length
                ? "Release requires review"
                : "No blockers in this selection"}
            </h2>
          )}
          <div className="row noPrint">
            <button onClick={() => window.print()}>Print / PDF</button>
            {["CSV", "JSON"].map((k) => (
              <button
                disabled={!rows.length}
                key={k}
                onClick={() =>
                  download(
                    rows.map((r) => ({
                      ...r,
                      report,
                      summary,
                      methodology: method,
                      trend: data,
                    })),
                    k,
                    report,
                  )
                }
              >
                {k}
              </button>
            ))}
          </div>
        </section>
      )}
      <div className="stats">
        {[
          [
            "Pass rate",
            runs.length ? ((100 * pass) / runs.length).toFixed(1) + "%" : "—",
            pass + " passed · " + fail + " failed",
          ],
          ["Executions", runs.length, cases.length + " test cases"],
          ["Mean score", avg(runs, "score") ?? "—", review + " need review"],
          ["Active defects", active.length, critical + " critical"],
          [
            "Mean latency",
            avg(runs, "ms") === null ? "—" : avg(runs, "ms") + " ms",
            "Recorded times",
          ],
        ].map(([label, v, h]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{v}</strong>
            <small>{h}</small>
          </div>
        ))}
      </div>
      <div className="plots">
        <section>
          <h2>Quality trend</h2>
          <p>Daily mean score · UTC</p>
          {data.length ? (
            <ResponsiveContainer width="100%" height={256}>
              <AreaChart
                data={data}
                margin={{ top: 16, right: 24, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
                    <stop stopColor="#5265ed" stopOpacity=".23" />
                    <stop offset="100%" stopColor="#5265ed" stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="var(--line)"
                  strokeDasharray="4 4"
                />
                <XAxis dataKey="date" minTickGap={24} tickMargin={10} />
                <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} />
                <Tooltip contentStyle={{ background: "var(--panel)" }} />
                <Area
                  isAnimationActive={false}
                  type="monotone"
                  dataKey="Quality"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "var(--panel)", strokeWidth: 2 }}
                  fill="url(#fill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p>No scores for this selection</p>
          )}
        </section>
        <section>
          <h2>Score by feature</h2>
          {features.map(([k, v]) => (
            <div key={k} className="bar">
              {k}
              <progress max="100" value={v || 0} />
              {v ?? "—"}
            </div>
          ))}
        </section>
      </div>
      <section>
        <h2>{report ? "Supporting records" : "Recent executions"}</h2>
        <Table
          full={!!report}
          rows={
            report
              ? rows.map((x) => ({ ...x, preference: x.human?.preference }))
              : runs.slice(0, 6)
          }
          cols={
            report === reports[2]
              ? "id title severity status created"
              : report === reports[3]
                ? "case previous model status regression notes"
                : report === reports[1]
                  ? "case title score status notes"
                  : report === reports[4]
                    ? "case title model provider score ms preference"
                    : cols
          }
          action={
            !report
              ? (r) => <button onClick={() => open(r)}>Inspect</button>
              : null
          }
        />
      </section>
      <section>
        <h2>Defect severity</h2>
        <div className="row">
          {levels.map((l) => (
            <span key={l}>
              {l} · {bugs.filter((b) => b.severity === l).length}
            </span>
          ))}
        </div>
      </section>
    </>
  );
}
