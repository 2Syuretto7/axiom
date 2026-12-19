"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Pt = { x: number; y: number };

/** Offsets chosen so that the crossing points stay well apart. */
const JITTER: Record<number, number[]> = {
  7: [0.07, 0.14, 0.17, 0.1, 0.12, 0.14, 0.1],
  8: [0.09, -0.09, 0.16, 0.07, -0.05, -0.08, 0.19, -0.08],
  9: [-0.1, 0, 0.08, 0.04, 0.02, 0.01, -0.06, -0.09, -0.08],
};

/** Vertices of a convex n-gon, slightly irregular so that no three diagonals meet at a point. */
function polygon(n: number): Pt[] {
  const jitter = JITTER[n] ?? [0.11, -0.07, 0.05, -0.12, 0.08, -0.04];
  return Array.from({ length: n }, (_, i) => {
    const t = ((i + jitter[i]) * 2 * Math.PI) / n - Math.PI / 2;
    return { x: 150 + 120 * Math.cos(t), y: 135 + 115 * Math.sin(t) };
  });
}

function meet(a: Pt, b: Pt, c: Pt, d: Pt): Pt {
  const den = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / den;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

function quads(n: number): number[][] {
  const out: number[][] = [];
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) out.push([a, b, c, d]);
  return out;
}

const NAMES = "ABCDEFGHI";

/** Lovász 11.1: each crossing of two diagonals is labelled by the four endpoints, and each four vertices give one crossing. */
export function DiagonalCrossings() {
  const [n, setN] = useState(6);
  const [k, setK] = useState(0);
  const P = polygon(n);
  const Q = quads(n);
  const q = Q[Math.min(k, Q.length - 1)];
  const pts = Q.map(([a, b, c, d]) => meet(P[a], P[c], P[b], P[d]));
  let distinct = 0;
  pts.forEach((p, i) => {
    if (pts.slice(0, i).every((r) => Math.hypot(r.x - p.x, r.y - p.y) > 0.5)) distinct++;
  });
  const diag: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) diag.push([i, j]);
  const isHot = (i: number, j: number) => (i === q[0] && j === q[2]) || (i === q[1] && j === q[3]);
  return (
    <Viz label="Crossings of diagonals">
      <Controls>
        <Stepper
          label="vertices"
          value={n}
          min={4}
          max={9}
          onChange={(v) => {
            setN(v);
            setK(0);
          }}
        />
        <Stepper label="four vertices" value={Math.min(k, Q.length - 1)} min={0} max={Q.length - 1} onChange={setK} />
      </Controls>
      <svg viewBox="0 0 300 270" style={{ width: "100%", maxWidth: 420, display: "block", margin: "0 auto" }} role="img" aria-label="convex polygon with all its diagonals and their crossing points">
        <polygon points={[...q.map((i) => `${P[i].x},${P[i].y}`)].join(" ")} fill="var(--link)" fillOpacity={0.1} stroke="none" />
        <polygon points={P.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} />
        {diag.map(([i, j]) => (
          <line key={`${i}-${j}`} x1={P[i].x} y1={P[i].y} x2={P[j].x} y2={P[j].y} stroke={isHot(i, j) ? "var(--link)" : "currentColor"} strokeOpacity={isHot(i, j) ? 1 : 0.35} strokeWidth={isHot(i, j) ? 2.2 : 1} />
        ))}
        {pts.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={i === k ? 5 : 2.4} fill={i === k ? "var(--error)" : "currentColor"} />
        ))}
        {P.map((p, i) => (
          <text key={i} x={150 + 136 * ((p.x - 150) / 120)} y={135 + 130 * ((p.y - 135) / 115) + 4} fontSize={12} textAnchor="middle" fill="currentColor">
            {NAMES[i]}
          </text>
        ))}
      </svg>
      <Readout>
        Vertices {q.map((i) => NAMES[i]).join("")}: the diagonals {NAMES[q[0]]}
        {NAMES[q[2]]} and {NAMES[q[1]]}
        {NAMES[q[3]]} cross at the red point. Crossing points found: {distinct}; choices of four vertices out of {n}: {Q.length}.
      </Readout>
    </Viz>
  );
}
