"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Mode = "addition" | "upper" | "parallel" | "hexagon";

function row(n: number): number[] {
  const r = [1];
  for (let k = 1; k <= n; k++) r.push((r[k - 1] * (n - k + 1)) / k);
  return r.map(Math.round);
}

const C = (n: number, k: number) => (k < 0 || k > n ? 0 : row(n)[k]);

/** Pascal's triangle with the identities of L1.5.7.2 highlighted around a chosen entry. */
export function PascalTriangle() {
  const rows = 11;
  const [mode, setMode] = useState<Mode>("addition");
  const [n, setN] = useState(7);
  const [k, setK] = useState(3);
  const kk = Math.min(k, n);
  // cells to mark: target (hot) and its summands (mark)
  const target = new Set<string>();
  const parts = new Set<string>();
  const others = new Set<string>();
  let text = "";
  const key = (a: number, b: number) => `${a},${b}`;
  if (mode === "addition") {
    target.add(key(n, kk));
    if (n > 0) {
      if (kk > 0) parts.add(key(n - 1, kk - 1));
      if (kk < n) parts.add(key(n - 1, kk));
    }
    text = n === 0 ? "The apex C(0, 0) = 1 has nothing above it." : `Addition formula: C(${n}, ${kk}) = C(${n - 1}, ${kk - 1}) + C(${n - 1}, ${kk}) = ${C(n - 1, kk - 1)} + ${C(n - 1, kk)} = ${C(n, kk)}.`;
  } else if (mode === "upper") {
    // C(n, k) = sum_{j = k-1}^{n-1} C(j, k-1), k >= 1
    const m = Math.max(kk, 1);
    target.add(key(n, m));
    const terms: string[] = [];
    let s = 0;
    for (let j = m - 1; j <= n - 1; j++) {
      parts.add(key(j, m - 1));
      terms.push(`${C(j, m - 1)}`);
      s += C(j, m - 1);
    }
    text = `Summation on the upper index: C(${m - 1}, ${m - 1}) + ... + C(${n - 1}, ${m - 1}) = ${terms.join(" + ")} = ${s} = C(${n}, ${m}). The summands run down one diagonal; the total sits just below and to the right of the last one.`;
  } else if (mode === "parallel") {
    // C(r + m + 1, m) = sum_{j=0}^{m} C(r + j, j) with r = n - kk - 1, m = kk
    const r = n - kk - 1;
    target.add(key(n, kk));
    const terms: string[] = [];
    let s = 0;
    if (r >= 0) {
      for (let j = 0; j <= kk; j++) {
        parts.add(key(r + j, j));
        terms.push(`${C(r + j, j)}`);
        s += C(r + j, j);
      }
    }
    text =
      r < 0
        ? "Choose an entry with k < n to see parallel summation."
        : `Parallel summation: C(${r}, 0) + C(${r + 1}, 1) + ... + C(${r + kk}, ${kk}) = ${terms.join(" + ")} = ${s} = C(${n}, ${kk}). The summands run down the other diagonal.`;
  } else {
    const ok = n >= 1 && n <= rows - 2 && kk >= 1 && kk <= n - 1;
    if (ok) {
      target.add(key(n, kk));
      const a = [key(n - 1, kk - 1), key(n, kk + 1), key(n + 1, kk)];
      const b = [key(n - 1, kk), key(n + 1, kk + 1), key(n, kk - 1)];
      a.forEach((x) => parts.add(x));
      b.forEach((x) => others.add(x));
      const pa = C(n - 1, kk - 1) * C(n, kk + 1) * C(n + 1, kk);
      const pb = C(n - 1, kk) * C(n + 1, kk + 1) * C(n, kk - 1);
      text = `Hexagon property: the six neighbours of C(${n}, ${kk}) = ${C(n, kk)}, multiplied alternately, give ${C(n - 1, kk - 1)}·${C(n, kk + 1)}·${C(n + 1, kk)} = ${pa.toLocaleString("en-IN")} and ${C(n - 1, kk)}·${C(n + 1, kk + 1)}·${C(n, kk - 1)} = ${pb.toLocaleString("en-IN")}.`;
    } else text = "Choose an entry with 1 ≤ k ≤ n − 1 and n ≤ 9, away from the edge, to see its hexagon.";
  }
  return (
    <Viz label="Pascal's triangle">
      <Controls>
        <Choice
          label="identity"
          options={[
            { value: "addition", label: "addition" },
            { value: "upper", label: "upper summation" },
            { value: "parallel", label: "parallel summation" },
            { value: "hexagon", label: "hexagon" },
          ]}
          value={mode}
          onChange={setMode}
        />
        <Stepper label="n" value={n} min={0} max={rows - 1} onChange={(v) => { setN(v); setK(Math.min(k, v)); }} />
        <Stepper label="k" value={kk} min={0} max={n} onChange={setK} />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        {Array.from({ length: rows }, (_, a) => (
          <div key={a} style={{ display: "flex", justifyContent: "center", gap: 3, marginBottom: 3 }}>
            {row(a).map((v, b) => {
              const id = key(a, b);
              const cls = target.has(id) ? "viz-cell mark" : parts.has(id) ? "viz-cell on" : others.has(id) ? "viz-cell on" : "viz-cell";
              return (
                <button
                  type="button"
                  key={b}
                  className={cls}
                  onClick={() => { setN(a); setK(b); }}
                  style={{
                    minWidth: 36,
                    height: 26,
                    fontSize: 12,
                    border: others.has(id) ? "2px dashed var(--link)" : undefined,
                    color: target.has(id) ? "var(--canvas)" : undefined,
                    cursor: "pointer",
                  }}
                >
                  {v}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <Readout>{text}</Readout>
    </Viz>
  );
}
