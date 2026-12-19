"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const LETTERS = "abcdef";

function subsets(n: number, k: number): string[] {
  const out: string[] = [];
  const go = (start: number, cur: string) => {
    if (cur.length === k) {
      out.push(cur);
      return;
    }
    for (let i = start; i < n; i++) go(i + 1, cur + LETTERS[i]);
  };
  go(0, "");
  return out;
}

function orderings(s: string): string[] {
  if (s.length <= 1) return [s];
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    for (const rest of orderings(s.slice(0, i) + s.slice(i + 1))) out.push(s[i] + rest);
  }
  return out;
}

const fact = (m: number): number => (m <= 1 ? 1 : m * fact(m - 1));

/** Lovász 1.8: the ordered k-subsets fall into C(n, k) rows of k! each. */
export function OrderedUnordered() {
  const [n, setN] = useState(4);
  const [k, setK] = useState(2);
  const kk = Math.min(k, n);
  const rows = subsets(n, kk);
  const perRow = fact(kk);
  const ordered = rows.length * perRow;
  return (
    <Viz label="ordered and unordered selections">
      <Controls>
        <Stepper
          label="n"
          value={n}
          min={1}
          max={6}
          onChange={(v) => {
            setN(v);
            setK(Math.min(k, v, 4));
          }}
        />
        <Stepper label="k" value={kk} min={0} max={Math.min(n, 4)} onChange={setK} />
      </Controls>
      <div style={{ maxHeight: 320, overflow: "auto" }}>
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>subset</th>
              <th>{`its ${perRow} ordering${perRow === 1 ? "" : "s"}`}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r || "empty"}>
                <td className="hot">{r ? `{${r.split("").join(", ")}}` : "empty set"}</td>
                <td className="mono-line" style={{ textAlign: "left" }}>
                  {r ? orderings(r).join("  ") : "(the empty list)"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`Every ordered ${kk}-subset of {${LETTERS.slice(0, n).split("").join(", ")}} appears exactly once in the table: ${n}·${n - 1}···${n - kk + 1} = ${ordered} of them in all${kk === 0 ? " (an empty product is 1)" : ""}. They sit in ${rows.length} rows of ${perRow}, one row for each ${kk}-subset, so the number of ${kk}-subsets is ${ordered}/${perRow} = ${rows.length}.`}
      </Readout>
    </Viz>
  );
}
