"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** The index-th bit string (in lexicographic order) with m zeros and n ones. */
function nthString(m: number, n: number, index: number): string {
  let s = "";
  let zeros = m;
  let ones = n;
  let i = index;
  while (zeros + ones > 0) {
    const withZero = zeros > 0 ? binom(zeros - 1 + ones, ones) : 0;
    if (i < withZero) {
      s += "0";
      zeros--;
    } else {
      i -= withZero;
      s += "1";
      ones--;
    }
  }
  return s;
}

/** Rosen 6.4, exercise 37: paths of unit steps right (0) and up (1) from (0, 0) to (m, n). */
export function LatticePaths() {
  const [m, setM] = useState(5);
  const [n, setN] = useState(3);
  const [idx, setIdx] = useState(0);
  const total = binom(m + n, n);
  const i = Math.min(idx, total - 1);
  const s = nthString(m, n, i);
  const cell = 34;
  const W = m * cell + 40;
  const H = n * cell + 40;
  const X = (x: number) => 20 + x * cell;
  const Y = (y: number) => H - 20 - y * cell;
  const pts: [number, number][] = [[0, 0]];
  for (const c of s) {
    const [x, y] = pts[pts.length - 1];
    pts.push(c === "0" ? [x + 1, y] : [x, y + 1]);
  }
  const last = s[s.length - 1];
  const viaLeft = m > 0 ? binom(m - 1 + n, n) : 0;
  const viaBelow = n > 0 ? binom(m + n - 1, n - 1) : 0;
  return (
    <Viz label="lattice paths">
      <Controls>
        <Stepper label="m" value={m} min={0} max={8} onChange={(v) => { setM(v); setIdx(0); }} />
        <Stepper label="n" value={n} min={0} max={6} onChange={(v) => { setN(v); setIdx(0); }} />
        <Stepper label="path number" value={i} min={0} max={total - 1} onChange={setIdx} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: W * 1.4, display: "block", margin: "0 auto" }}>
        {Array.from({ length: m + 1 }, (_, x) => (
          <line key={`v${x}`} x1={X(x)} x2={X(x)} y1={Y(0)} y2={Y(n)} stroke="currentColor" opacity={0.2} />
        ))}
        {Array.from({ length: n + 1 }, (_, y) => (
          <line key={`h${y}`} x1={X(0)} x2={X(m)} y1={Y(y)} y2={Y(y)} stroke="currentColor" opacity={0.2} />
        ))}
        <polyline points={pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="none" stroke="var(--error)" strokeWidth={3} />
        <circle cx={X(0)} cy={Y(0)} r={4} fill="var(--link)" />
        <circle cx={X(m)} cy={Y(n)} r={4} fill="var(--link)" />
      </svg>
      <div className="mono-line" style={{ textAlign: "center" }}>{s || "(the empty path)"}</div>
      <Readout>
        {`A path from (0, 0) to (${m}, ${n}) is a string of ${m} zeros (steps right) and ${n} ones (steps up), fixed by the positions of its ones: there are C(${m + n}, ${n}) = ${total.toLocaleString("en-IN")} paths. ${
          m > 0 && n > 0
            ? `The last step comes from the left (${viaLeft} paths) or from below (${viaBelow} paths), so C(${m + n}, ${n}) = C(${m + n - 1}, ${n}) + C(${m + n - 1}, ${n - 1}); this path's last step is ${last === "0" ? "from the left" : "from below"}.`
            : ""
        }`}
      </Readout>
    </Viz>
  );
}
