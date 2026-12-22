"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type Perm, compose, cycleString, cyclesOf, inverse, lcm } from "./groups";
import { Act, r1, tap } from "./gparts";

const START: [Perm, Perm] = [
  [1, 2, 0, 3, 4],
  [1, 0, 3, 4, 2],
];
const W = 340;
const X = (i: number) => 40 + 65 * i;
const Y = [26, 126, 226];

/** Dummit and Foote 1.3: to compute στ, follow each point through τ and then through σ. */
export function CycleComposer() {
  const [[s, t], setST] = useState<[Perm, Perm]>(START);
  const [point, setPoint] = useState(0);
  const [held, setHeld] = useState<{ w: 0 | 1; i: number } | null>(null);
  const product = compose(s, t);
  // Tapping two arrowheads of the same permutation swaps where those arrows end.
  const touch = (w: 0 | 1, i: number) => {
    if (!held || held.w !== w) return setHeld({ w, i });
    if (held.i !== i) {
      const p = [...(w === 0 ? s : t)];
      const [a, b] = [p.indexOf(held.i), p.indexOf(i)];
      [p[a], p[b]] = [p[b], p[a]];
      setST(w === 0 ? [p, t] : [s, p]);
    }
    setHeld(null);
  };
  const mid = t[point];
  const orbit = cyclesOf(product).find((c) => c.includes(point))!;
  const strand = (p: Perm, y: number, from: number) =>
    p.map((j, i) => (
      <line key={i} x1={X(i)} y1={y + 14} x2={X(j)} y2={y + 84} stroke={i === from ? "var(--link)" : "currentColor"} strokeOpacity={i === from ? 1 : 0.35} strokeWidth={i === from ? 3 : 1.3} />
    ));
  const node = (row: number, i: number, on: boolean, act: () => void, label: string, held_: boolean) => (
    <g key={`${row}-${i}`} {...tap(label, act, held_)}>
      <circle cx={X(i)} cy={Y[row]} r={14} fill={on ? "var(--link)" : "var(--canvas)"} stroke={held_ ? "var(--error)" : "currentColor"} strokeWidth={held_ ? 3 : 1.2} />
      <text x={X(i)} y={Y[row] + 5} textAnchor="middle" fontSize={14} fill={on ? "var(--canvas)" : "currentColor"}>
        {i + 1}
      </text>
    </g>
  );
  return (
    <Viz label="first τ, then σ">
      <Controls>
        <Act onClick={() => setST([t, s])}>Swap σ and τ</Act>
        <Act onClick={() => setST([inverse(t), t])}>Let σ = τ⁻¹</Act>
        <Act
          onClick={() => {
            setST(START);
            setPoint(0);
            setHeld(null);
          }}
        >
          Start again
        </Act>
      </Controls>
      <svg viewBox={`0 0 ${W} 252`} width={W} height={252} role="group" aria-label="Five points carried by tau and then by sigma">
        {strand(t, Y[0], point)}
        {strand(s, Y[1], mid)}
        {[0, 1, 2, 3, 4].map((i) => node(0, i, i === point, () => setPoint(i), `Follow point ${i + 1}`, false))}
        {[0, 1, 2, 3, 4].map((i) => node(1, i, i === mid, () => touch(1, i), `Redirect tau: arrow into ${i + 1}`, held?.w === 1 && held.i === i))}
        {[0, 1, 2, 3, 4].map((i) => node(2, i, i === product[point], () => touch(0, i), `Redirect sigma: arrow into ${i + 1}`, held?.w === 0 && held.i === i))}
        <text x={r1(W - 8)} y={80} fontSize={16} textAnchor="end" fill="currentColor">
          τ
        </text>
        <text x={W - 8} y={180} fontSize={16} textAnchor="end" fill="currentColor">
          σ
        </text>
      </svg>
      <Readout>
        τ = {cycleString(t)} and σ = {cycleString(s)}. The point {point + 1} goes to {mid + 1} and then to {product[point] + 1}; carrying on gives {orbit.length > 1 ? `the cycle (${orbit.map((i) => i + 1).join(" ")})` : `a fixed point`}. So στ = {cycleString(product)}, of order {cyclesOf(product).reduce((l, c) => lcm(l, c.length), 1)}, while τσ = {cycleString(compose(t, s))}. Tap a top point to follow it; tap two points in a lower row to swap the arrows that end there.
      </Readout>
    </Viz>
  );
}
