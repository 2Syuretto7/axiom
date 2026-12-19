"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

function subfactorials(n: number): number[] {
  const d = [1, 0];
  for (let m = 2; m <= n; m++) d.push((m - 1) * (d[m - 1] + d[m - 2]));
  return d;
}

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** A random permutation from a seed (Fisher–Yates with a small linear congruential generator). */
function permutation(n: number, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  let s = seed * 7919 + 17;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Concrete Mathematics 5.3: the football victory problem. */
export function HatCheck() {
  const [n, setN] = useState(6);
  const [seed, setSeed] = useState(1);
  const d = subfactorials(n);
  const perm = permutation(n, seed);
  const fixed = perm.filter((v, i) => v === i).length;
  const fact = (m: number): number => (m <= 1 ? 1 : m * fact(m - 1));
  const names = "ABCDEFGHIJKL";
  return (
    <Viz label="hats returned at random">
      <Controls>
        <Stepper label="fans n" value={n} min={1} max={12} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          throw the hats again
        </button>
      </Controls>
      <div style={{ display: "flex", gap: 4, justifyContent: "center", flexWrap: "wrap" }}>
        {perm.map((h, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 12 }}>
            <div className={h === i ? "viz-cell mark" : "viz-cell"} style={{ width: 30, height: 28, lineHeight: "28px", color: h === i ? "var(--canvas)" : undefined }}>
              {names[h]}
            </div>
            <div style={{ opacity: 0.7 }}>fan {names[i]}</div>
          </div>
        ))}
      </div>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>k fans get their own hat</th>
            {Array.from({ length: n + 1 }, (_, k) => (
              <th key={k}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>h(n, k) = C(n, k)·(n − k)¡</td>
            {Array.from({ length: n + 1 }, (_, k) => (
              <td key={k} className={k === fixed ? "hot" : undefined}>
                {(binom(n, k) * d[n - k]).toLocaleString("en-IN")}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {`This throw returns ${fixed} hat${fixed === 1 ? "" : "s"} to ${fixed === 1 ? "its owner" : "their owners"}. Of the ${fact(n).toLocaleString("en-IN")} ways the hats can land, ${d[n].toLocaleString("en-IN")} (the subfactorial ${n}¡) give nobody the right hat; n!/e = ${(fact(n) / Math.E).toFixed(3)} rounds to it. The probability ${(d[n] / fact(n)).toFixed(6)} is already close to 1/e = 0.367879.`}
      </Readout>
    </Viz>
  );
}
