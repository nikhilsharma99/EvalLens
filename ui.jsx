import React from "react";
import Papa from "papaparse";
export const stages = [
    "Open",
    "In Progress",
    "Resolved",
    "Retest",
    "Closed",
    "Reopened",
  ],
  levels = ["Critical", "High", "Medium", "Low"],
  labels = {
    actual: "Actual output",
    expected: "Expected result",
    reference: "Reference answer",
    case: "Test ID",
    ms: "Time (ms)",
    created: "Created · UTC",
    notes: "Findings",
    score: "Score",
    provider: "Origin",
    source: "Source content",
    criteria: "Evaluation criteria",
    review: "Require human review",
  };
export const cap = (k) => labels[k] || k[0].toUpperCase() + k.slice(1);
export function Select({ name, list, value, set, all = false }) {
  return (
    <select
      aria-label={name}
      value={value ?? ""}
      onChange={(e) => set(e.target.value)}
    >
      {all && <option value="">All {name}</option>}
      {list.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function Fields({ data, set, keys, options = {} }) {
  return (
    <div className="fields">
      {keys.split(" ").map((k) => {
        let change = (v) => set({ ...data, [k]: v }),
          props = {
            value: data[k] ?? "",
            onChange: (e) => change(e.target.value),
          };
        return (
          <label key={k}>
            {cap(k)}
            {options[k] ? (
              <Select
                name={cap(k)}
                list={options[k]}
                value={data[k]}
                set={change}
              />
            ) : k === "review" ? (
              <input
                type="checkbox"
                checked={!!data[k]}
                onChange={(e) => change(e.target.checked)}
              />
            ) : [
                "source",
                "actual",
                "expected",
                "reference",
                "steps",
                "description",
                "prompt",
                "resolution",
                "comment",
              ].includes(k) ? (
              <textarea {...props} />
            ) : (
              <input
                type={
                  ["threshold", "preference"].includes(k) ? "number" : "text"
                }
                {...props}
              />
            )}
          </label>
        );
      })}
    </div>
  );
}
export function Table({ rows, cols, action, check, full = false }) {
  const [offset, move] = React.useState(0);
  const size = 25;
  const start = full || offset >= rows.length ? 0 : offset;
  const end = full ? rows.length : Math.min(start + size, rows.length);
  return rows.length ? (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {check && <th>Select</th>}
            {cols.split(" ").map((k) => (
              <th key={k}>{cap(k)}</th>
            ))}
            {action && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.slice(start, end).map((r) => (
            <tr key={r.id}>
              {check && <td>{check(r)}</td>}
              {cols.split(" ").map((k) => (
                <td key={k} className={k}>
                  {k === "status" ? (
                    <span className={"state " + r.status.split(" ")[0]}>
                      {r.status}
                    </span>
                  ) : k === "created" ? (
                    r[k].slice(0, 16).replace("T", " ")
                  ) : typeof r[k] === "boolean" ? (
                    r[k] ? (
                      "Yes"
                    ) : (
                      "No"
                    )
                  ) : (
                    (r[k] ?? "—")
                  )}
                </td>
              ))}
              {action && (
                <td>
                  <div className="flex gap-2">{action(r)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!full && rows.length > size && (
        <div className="pager">
          <button disabled={!start} onClick={() => move(start - size)}>
            Previous
          </button>
          <span aria-live="polite">
            {start + 1} to {end} of {rows.length}
          </span>
          <button disabled={end === rows.length} onClick={() => move(end)}>
            Next
          </button>
        </div>
      )}
    </div>
  ) : (
    <p>No matching records</p>
  );
}
export function download(rows, type, name) {
  let csv = type === "CSV";
  let text = csv
    ? Papa.unparse(
        rows.map((r) =>
          Object.fromEntries(
            Object.entries(r).map(([k, v]) => [
              k,
              typeof v === "object" ? JSON.stringify(v) : v,
            ]),
          ),
        ),
        {
          escapeFormulae: true,
          columns: [...new Set(rows.flatMap(Object.keys))],
        },
      )
    : JSON.stringify(rows, null, 2);
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv ? "\ufeff" : "", text], {
      type: csv ? "text/csv" : "application/json",
    }),
  );
  a.download = name + "." + type.toLowerCase();
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function parse(text, csv) {
  let data = csv
    ? Papa.parse(text, { header: true, skipEmptyLines: true })
    : null;
  if (data?.errors.length) throw Error("Malformed CSV");
  let rows = csv ? data.data : JSON.parse(text);
  if (
    !Array.isArray(rows) ||
    !rows.length ||
    rows.some((x) => !x.title || !x.feature)
  )
    throw Error("Each row needs a title and feature");
  return rows;
}
export function Media({ value, set }) {
  return (
    <div className="row">
      {value &&
        (value.startsWith("data:video") ? (
          <video controls src={value} />
        ) : (
          <img width="200" alt="Test fixture" src={value} />
        ))}
      {set && (
        <>
          <input
            aria-label="Upload media"
            type="file"
            accept="image/png,image/jpeg,video/mp4"
            onChange={(e) => {
              let f = e.target.files[0];
              if (!f) return;
              if (
                f.size > 3700000 ||
                !["image/png", "image/jpeg", "video/mp4"].includes(f.type)
              )
                return alert("Use PNG, JPEG or MP4 under 3.7 MB");
              let reader = new FileReader();
              reader.onload = () => set(reader.result);
              reader.readAsDataURL(f);
            }}
          />
          {value && <button onClick={() => set("")}>Remove media</button>}
        </>
      )}
    </div>
  );
}
export function tile(t) {
  if (!t.tiles || t.media) return t;
  let c = document.createElement("canvas");
  c.width = 360;
  c.height = 100;
  let ctx = c.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 360, 100);
  ctx.fillStyle = ["red", "blue", "green", "orange", "purple"][t.tiles - 1];
  for (let i = 0; i < t.tiles; i++) ctx.fillRect(12 + i * 68, 20, 56, 56);
  return { ...t, media: c.toDataURL() };
}
