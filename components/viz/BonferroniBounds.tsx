"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { choose } from "./prob";

/** Ross 2.4 and Example 5m: inclusion–exclusion one term at a time, for the matching problem or for a die value that never shows. */
export function BonferroniBounds() {
  const [n, setN] = useState(6);
  const [r, setR] = useState(2);
  const [which, setWhich] = useState(0);
  const m = which === 0 ? n : 6;
  // S_j: the sum of the probabilities of all j-fold intersections.
  let f = 1;
  const S = Array.from({ length: m }, (_, i) => {
    const j = i + 1;
    f *= j;
    return which === 0 ? 1 / f : choose(6, j) * (1 - j / 6) ** n;
  });
  const partial: number[] = [];
  S.forEach((s, i) => partial.push((partial[i - 1] ?? 0) + (i % 2 === 0 ? s : -s)));
  const exact = partial[m - 1];
  const rr = Math.min(r, m);
  const W = 520;
  const H = 210;
  const hi = Math.max(1.05, ...partial);
  const lo = Math.min(0, ...partial);
  const X = (i: number) => 40 + ((i + 0.5) * (W - 60)) / m;
  const Y = (v: number) => H - 24 - ((v - lo) / (hi - lo)) * (H - 44);
  return (
    <Viz label="inclusion–exclusion, term by term">
      <Controls>
        <Stepper label="problem" value={which} min={0} max={1} onChange={setWhich} format={(v) => (v === 0 ? "a matching card" : "a missing die value")} />
        <Stepper label={which === 0 ? "cards n" : "rolls n"} value={n} min={2} max={which === 0 ? 10 : 30} onChange={setN} />
        <Stepper label="terms used" value={rr} min={1} max={m} onChange={setR} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Partial sums of the inclusion–exclusion formula, alternately above and below the exact probability." style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        <line x1={30} x2={W - 10} y1={Y(exact)} y2={Y(exact)} stroke="var(--success)" strokeWidth={1.5} />
        <polyline points={partial.slice(0, rr).map((v, i) => `${X(i)},${Y(v)}`).join(" ")} fill="none" stroke="currentColor" opacity={0.4} />
        {partial.map((v, i) => (
          <g key={i} opacity={i < rr ? 1 : 0.18}>
            <circle cx={X(i)} cy={Y(v)} r={5} fill={i % 2 === 0 ? "var(--link)" : "var(--error)"} />
            <text x={X(i)} y={H - 6} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>
              {i + 1}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        After {rr} {rr === 1 ? "term" : "terms"} the sum is {partial[rr - 1].toFixed(5)}, {rr === m ? "which is exact" : rr % 2 === 1 ? "an upper bound" : "a lower bound"}. The exact probability of {which === 0 ? "at least one match" : "at least one value never showing"} is {exact.toFixed(5)}
        {which === 0 ? `, against 1 − 1/e = ${(1 - Math.exp(-1)).toFixed(5)}` : ""}.
      </Readout>
    </Viz>
  );
}
