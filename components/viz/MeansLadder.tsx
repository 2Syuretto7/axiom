"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** a < √(ab) < (a + b)/2 < b on a number line, with the square that proves the middle step. */
export function MeansLadder() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(9);
  const g = Math.sqrt(a * b);
  const m = (a + b) / 2;
  const W = 460;
  const lo = 0;
  const hi = 20;
  const X = (v: number) => 20 + ((v - lo) / (hi - lo)) * (W - 40);
  const pts = [
    { v: a, name: "a", dy: -14 },
    { v: g, name: "√ab", dy: 30 },
    { v: m, name: "(a+b)/2", dy: -14 },
    { v: b, name: "b", dy: 30 },
  ];
  const gap = m - g;
  const sq = (a - b) * (a - b);
  return (
    <Viz label="the arithmetic and geometric means">
      <Controls>
        <Stepper label="a" value={a} min={0} max={20} onChange={(v) => setA(v)} />
        <Stepper label="b" value={b} min={0} max={20} onChange={(v) => setB(v)} />
      </Controls>
      <svg viewBox={`0 0 ${W} 80`} role="img" aria-label={`Number line from 0 to 20 marking a = ${a}, the geometric mean ${fmt(g)}, the arithmetic mean ${fmt(m)} and b = ${b}.`} style={{ width: "100%", maxWidth: W }}>
        <line x1={X(lo)} x2={X(hi)} y1={40} y2={40} stroke="currentColor" opacity={0.55} />
        {[0, 5, 10, 15, 20].map((t) => (
          <g key={t}>
            <line x1={X(t)} x2={X(t)} y1={36} y2={44} stroke="currentColor" opacity={0.4} />
            <text x={X(t)} y={76} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.5}>
              {t}
            </text>
          </g>
        ))}
        {pts.map((p) => (
          <g key={p.name}>
            <circle cx={X(p.v)} cy={40} r={4} fill={p.name.includes("√") || p.name.includes("/") ? "var(--link)" : "currentColor"} />
            <text x={X(p.v)} y={40 + p.dy} fontSize={11} textAnchor="middle" fill="currentColor">
              {p.name}
            </text>
          </g>
        ))}
      </svg>
      <p className="mono-line">
        √ab = {fmt(g)} · (a+b)/2 = {fmt(m)} · (a+b)/2 − √ab = {fmt(gap)} · (√a − √b)²/2 = {fmt((Math.sqrt(a) - Math.sqrt(b)) ** 2 / 2)}
      </p>
      <p className="mono-line">
        ((a+b)/2)² − ab = (a − b)²/4 = {fmt(sq / 4)} <span className="hot">{sq === 0 ? "= 0: the means agree" : "> 0"}</span>
      </p>
      <Readout>
        {a === b
          ? `With a = b the two means are both ${a}. Equality holds exactly when a = b, because (a − b)² = 0 only then.`
          : `The gap between the means is (√a − √b)²/2, a square divided by 2, so it is never negative and is zero only when a = b. Push a and b apart and watch the gap grow.`}
      </Readout>
    </Viz>
  );
}
