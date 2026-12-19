"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** All 2 × n tilings as strings of V (one vertical domino) and H (two stacked horizontal dominoes). */
function tilings(n: number): string[] {
  if (n === 0) return [""];
  if (n === 1) return ["V"];
  return [...tilings(n - 1).map((t) => "V" + t), ...tilings(n - 2).map((t) => "H" + t)];
}

const binom = (n: number, k: number) => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};

const S = 12;

function Tiling({ t }: { t: string }) {
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  let col = 0;
  for (const ch of t) {
    if (ch === "V") {
      rects.push({ x: col, y: 0, w: 1, h: 2 });
      col += 1;
    } else {
      rects.push({ x: col, y: 0, w: 2, h: 1 }, { x: col, y: 1, w: 2, h: 1 });
      col += 2;
    }
  }
  return (
    <svg width={Math.max(1, col) * S + 2} height={2 * S + 2} aria-label={`tiling ${t || "empty"}`} style={{ margin: 3 }}>
      {rects.map((r, i) => (
        <rect
          key={i}
          x={1 + r.x * S + 1}
          y={1 + r.y * S + 1}
          width={r.w * S - 2}
          height={r.h * S - 2}
          rx={2}
          fill={r.h === 2 ? "var(--link)" : "none"}
          stroke="var(--link)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}

/** Concrete Mathematics 7.1: domino tilings of 2 × n and 3 × n rectangles, counted by their kinds of dominoes. */
export function DominoTilings() {
  const [n, setN] = useState(5);
  const all = tilings(n);
  const rows: { m: number; count: number }[] = [];
  for (let m = 0; 2 * m <= n; m++) rows.push({ m, count: binom(n - m, m) });
  // 3 × 2h tilings: U = sum over k of C(h + k, h - k) 2^k
  const three: { w: number; total: number }[] = [];
  for (let h = 0; h <= 6; h++) {
    let total = 0;
    for (let k = 0; k <= h; k++) total += binom(h + k, h - k) * 2 ** k;
    three.push({ w: 2 * h, total });
  }
  return (
    <Viz label="domino tilings">
      <Controls>
        <Stepper label="n" value={n} min={0} max={8} onChange={setN} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center" }}>
        {all.map((t, i) => (
          <Tiling key={i} t={t} />
        ))}
      </div>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>pairs of horizontals m</th>
            {rows.map((r) => (
              <td key={r.m}>{r.m}</td>
            ))}
            <th>total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th>tilings C(n − m, m)</th>
            {rows.map((r) => (
              <td key={r.m}>{r.count}</td>
            ))}
            <td className="hot">{all.length}</td>
          </tr>
        </tbody>
      </table>
      <Readout>
        {`There are T(${n}) = ${all.length} tilings of a 2 × ${n} rectangle, the Fibonacci number F(${n + 1}). Shaded dominoes are vertical. Treating a vertical domino as v and a pair of horizontals as h², the generating function 1/(1 − v − h²) expands into Σ C(j + m, j) v^j h^(2m), and the row above is that count for j = n − 2m verticals. For 3 × n rectangles the same method gives 1/(1 − 4z³ + z⁶)·(1 − z³), and the counts for widths ${three.map((t) => t.w).join(", ")} are ${three.map((t) => t.total).join(", ")}.`}
      </Readout>
    </Viz>
  );
}
