"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** All ways to write n as an ordered sum of k nonnegative parts, in lexicographic order, largest first part first. */
function compositions(n: number, k: number): number[][] {
  if (k === 1) return [[n]];
  const out: number[][] = [];
  for (let first = n; first >= 0; first--) {
    for (const rest of compositions(n - first, k - 1)) out.push([first, ...rest]);
  }
  return out;
}

const NAMES = ["Alice", "Bob", "Carl", "Diane", "Eve", "Fred"];

/** Lovász 3.4 and Rosen 6.5, Theorem 2: pennies to children, drawn as stars and bars. */
export function StarsAndBars() {
  const [n, setN] = useState(7);
  const [k, setK] = useState(4);
  const [rule, setRule] = useState("at least 0");
  const [idx, setIdx] = useState(0);
  const low = rule === "at least 1" ? 1 : 0;
  const spare = n - low * k;
  const list = spare >= 0 ? compositions(spare, k) : [];
  const total = list.length;
  const i = total === 0 ? 0 : Math.min(idx, total - 1);
  const parts = total === 0 ? [] : list[i].map((x) => x + low);
  const symbols: { star: boolean; child: number }[] = [];
  parts.forEach((p, c) => {
    for (let j = 0; j < p; j++) symbols.push({ star: true, child: c });
    if (c < k - 1) symbols.push({ star: false, child: c });
  });
  const formula =
    low === 0
      ? `C(n + k − 1, k − 1) = C(${n + k - 1}, ${k - 1}) = ${binom(n + k - 1, k - 1)}`
      : `C(n − 1, k − 1) = C(${n - 1}, ${k - 1}) = ${binom(n - 1, k - 1)}`;
  return (
    <Viz label="stars and bars">
      <Controls>
        <Stepper label="pennies n" value={n} min={1} max={12} onChange={(v) => { setN(v); setIdx(0); }} />
        <Stepper label="children k" value={k} min={1} max={6} onChange={(v) => { setK(v); setIdx(0); }} />
        <Choice label="each child gets" options={[{ value: "at least 0", label: "at least 0" }, { value: "at least 1", label: "at least 1" }]} value={rule} onChange={(r) => { setRule(r); setIdx(0); }} />
      </Controls>
      {total === 0 ? (
        <Readout>{`With ${n} pennies we cannot give each of ${k} children at least one. There are no distributions.`}</Readout>
      ) : (
        <>
          <Controls>
            <Stepper label="distribution number" value={i + 1} min={1} max={total} onChange={(v) => setIdx(v - 1)} />
          </Controls>
          <div style={{ display: "flex", gap: 4, justifyContent: "center", flexWrap: "wrap", alignItems: "center", minHeight: 34 }}>
            {symbols.map((s, j) =>
              s.star ? (
                <div
                  key={j}
                  className={s.child % 2 === 0 ? "viz-cell mark" : "viz-cell on"}
                  style={{ width: 26, height: 26, borderRadius: 13, lineHeight: "26px", textAlign: "center", fontSize: 12, color: s.child % 2 === 0 ? "var(--canvas)" : undefined }}
                >
                  *
                </div>
              ) : (
                <div key={j} style={{ width: 4, height: 34, background: "var(--error)" }} />
              ),
            )}
          </div>
          <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
            <tbody>
              <tr>
                {parts.map((_, c) => (
                  <th key={c}>{NAMES[c]}</th>
                ))}
              </tr>
              <tr>
                {parts.map((p, c) => (
                  <td key={c}>{p}</td>
                ))}
              </tr>
            </tbody>
          </table>
          <Readout>
            {low === 0
              ? `A distribution is a row of ${n} stars (pennies) and ${k - 1} bars (where a new child starts), ${n + k - 1} symbols in all. Choosing which ${k - 1} of the ${n + k - 1} places hold bars decides everything, so there are ${formula} distributions. This is number ${i + 1}.`
              : `Every child gets at least one, so no two bars may touch and no bar may sit at an end: the ${k - 1} bars go into ${k - 1} of the ${n - 1} gaps between the ${n} pennies. There are ${formula} distributions. Equivalently, hand one penny to each child first and share out the other ${spare} freely: C(${spare + k - 1}, ${k - 1}). This is number ${i + 1}.`}
          </Readout>
        </>
      )}
    </Viz>
  );
}
