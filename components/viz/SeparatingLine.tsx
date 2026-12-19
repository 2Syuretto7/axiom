"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { closestOnSegment, type P2 } from "./hull";

const A: P2[] = [
  [1, 1],
  [4, 0],
  [5, 3],
  [2, 5],
];
const B0: P2[] = [
  [6, 4],
  [9, 3],
  [10, 6],
  [7, 8],
];

const dot = (u: P2, v: P2) => u[0] * v[0] + u[1] * v[1];
const dist2 = (u: P2, v: P2) => (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2;

/** Separating axis test for two convex polygons: they meet exactly when every edge normal sees their projections overlap. */
function overlap(P: P2[], Q: P2[]): boolean {
  for (const poly of [P, Q]) {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const n: P2 = [b[1] - a[1], a[0] - b[0]];
      const pp = P.map((v) => dot(n, v));
      const qq = Q.map((v) => dot(n, v));
      if (
        Math.max(...pp) < Math.min(...qq) - 1e-12 ||
        Math.max(...qq) < Math.min(...pp) - 1e-12
      )
        return false;
    }
  }
  return true;
}

/** Closest pair of points between two disjoint convex polygons. */
function closestPair(P: P2[], Q: P2[]): [P2, P2] {
  let best: [P2, P2] = [P[0], Q[0]];
  let d = Infinity;
  const tryPair = (p: P2, q: P2) => {
    const e = dist2(p, q);
    if (e < d) {
      d = e;
      best = [p, q];
    }
  };
  for (const p of P)
    for (let j = 0; j < Q.length; j++)
      tryPair(p, closestOnSegment(p, Q[j], Q[(j + 1) % Q.length]));
  for (const q of Q)
    for (let i = 0; i < P.length; i++)
      tryPair(closestOnSegment(q, P[i], P[(i + 1) % P.length]), q);
  return best;
}

/** Lay 8.4 (hyperplanes [f:d], theorem 12): two disjoint compact convex sets are strictly separated by a hyperplane, here the perpendicular bisector of their closest points. */
export function SeparatingLine() {
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const B = B0.map(([x, y]) => [x + dx, y + dy] as P2);
  const meet = overlap(A, B);
  const [p, q] = meet ? [A[0], B[0]] : closestPair(A, B);
  const n: P2 = [q[0] - p[0], q[1] - p[1]];
  const m: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const d = dot(n, m);
  const fA = A.map((v) => dot(n, v));
  const fB = B.map((v) => dot(n, v));
  const line = (t: number): P2 => [m[0] - n[1] * t, m[1] + n[0] * t];
  const poly = (
    P: P2[],
    s: { x: (v: number) => number; y: (v: number) => number },
  ) => P.map((v) => `${s.x(v[0])},${s.y(v[1])}`).join(" ");
  const sign = (v: number) => (v < 0 ? `− ${fmt(-v, 2)}` : `+ ${fmt(v, 2)}`);

  return (
    <Viz label="Separating two convex sets by a line">
      <Controls>
        <Stepper
          label="shift B across"
          value={dx}
          min={-6}
          max={2}
          step={0.5}
          onChange={setDx}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="shift B up"
          value={dy}
          min={-5}
          max={2}
          step={0.5}
          onChange={setDy}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-1}
        xmax={12}
        ymin={-2}
        ymax={10}
        width={420}
        height={390}
        label="two convex polygons A and B, the closest points between them, and the line that separates them"
      >
        {(s) => (
          <>
            <polygon
              points={poly(A, s)}
              fill="var(--link)"
              fillOpacity={0.15}
              stroke="var(--link)"
              strokeWidth={2}
            />
            <polygon
              points={poly(B, s)}
              fill="var(--success)"
              fillOpacity={0.15}
              stroke="var(--success)"
              strokeWidth={2}
            />
            {!meet && (
              <>
                <line
                  x1={s.x(line(-50)[0])}
                  y1={s.y(line(-50)[1])}
                  x2={s.x(line(50)[0])}
                  y2={s.y(line(50)[1])}
                  stroke="var(--error)"
                  strokeWidth={2}
                />
                <line
                  x1={s.x(p[0])}
                  y1={s.y(p[1])}
                  x2={s.x(q[0])}
                  y2={s.y(q[1])}
                  stroke="currentColor"
                  strokeDasharray="4 3"
                />
                <circle
                  cx={s.x(p[0])}
                  cy={s.y(p[1])}
                  r={4}
                  fill="var(--link)"
                />
                <circle
                  cx={s.x(q[0])}
                  cy={s.y(q[1])}
                  r={4}
                  fill="var(--success)"
                />
              </>
            )}
          </>
        )}
      </Plot>
      <Readout>
        {meet ? (
          <>
            A (blue) and B (green) now share points. No line can put them on
            opposite sides, because a shared point would have to be on both
            sides at once.
          </>
        ) : (
          <>
            The closest points are p = ({fmt(p[0], 2)}, {fmt(p[1], 2)}) in A and
            q = ({fmt(q[0], 2)}, {fmt(q[1], 2)}) in B, at distance{" "}
            {fmt(Math.sqrt(dot(n, n)), 3)}. Take n = q − p and f(x) ={" "}
            {fmt(n[0], 2)}x₁ {sign(n[1])}x₂. The red line is [f : {fmt(d, 2)}],
            the perpendicular bisector of pq. On the corners of A, f is at most{" "}
            {fmt(Math.max(...fA), 2)}; on the corners of B it is at least{" "}
            {fmt(Math.min(...fB), 2)}. So f(A) &lt; {fmt(d, 2)} &lt; f(B), and
            the line separates A and B strictly.
          </>
        )}
      </Readout>
    </Viz>
  );
}
