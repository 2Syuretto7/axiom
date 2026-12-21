"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Pot = { label: string; U: (x: number) => number; dU: (x: number) => number; x: [number, number]; e: [number, number]; text: string };

const POTS: Record<string, Pot> = {
  well: { label: "double well", U: (x) => x ** 4 / 4 - x ** 2 / 2, dU: (x) => x ** 3 - x, x: [-2, 2], e: [-0.25, 1.2], text: "U = x⁴/4 − x²/2" },
  pendulum: { label: "pendulum", U: (x) => -Math.cos(x), dU: (x) => Math.sin(x), x: [-7, 7], e: [-1, 2], text: "U = −cos x" },
  cubic: { label: "cubic", U: (x) => x ** 3 / 3 - x, dU: (x) => x * x - 1, x: [-2.5, 2.2], e: [-0.8, 1.2], text: "U = x³/3 − x" },
  soft: { label: "x⁴", U: (x) => x ** 4 / 4, dU: (x) => x ** 3, x: [-2, 2], e: [0, 1.5], text: "U = x⁴/4" },
};

/** Arnold section 12: Newton's equation x'' = −U′(x). The energy E = y²/2 + U(x) is conserved, so the phase curves are its level lines; minima of U are centres, maxima are saddles, and the period of the oscillation at energy E is T = √2 ∫ dx/√(E − U). */
export function PotentialPortrait({ potential = "well" }: Record<string, string>) {
  const [key, setKey] = useState(POTS[potential] ? potential : "well");
  const P = POTS[key];
  const [k, setK] = useState(6);
  const E = P.e[0] + ((P.e[1] - P.e[0]) * k) / 20;
  const [xa, xb] = P.x;
  const ymax = Math.sqrt(2 * (P.e[1] - Math.min(...Array.from({ length: 200 }, (_, i) => P.U(xa + ((xb - xa) * i) / 199))))) + 0.2;
  // The intervals where U < E, found on a fine grid; the bounded ones are the potential wells that hold an oscillation.
  const n = 4000;
  const grid = Array.from({ length: n + 1 }, (_, i) => xa + ((xb - xa) * i) / n);
  const comps: [number, number][] = [];
  // Refine a turning point U(x) = E between a grid point and its neighbour by bisection.
  const edge = (p: number, q: number) => {
    if (p === q) return p;
    let lo = p;
    let hi = q;
    const inLo = P.U(lo) < E;
    for (let j = 0; j < 50; j++) {
      const mid = (lo + hi) / 2;
      if (P.U(mid) < E === inLo) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
  let start: number | null = null;
  grid.forEach((x, i) => {
    const inside = P.U(x) < E;
    if (inside && start === null) start = i;
    if ((!inside || i === n) && start !== null) {
      comps.push([edge(grid[Math.max(start - 1, 0)], grid[start]), inside ? grid[i] : edge(grid[i - 1], grid[i])]);
      start = null;
    }
  });
  const bounded = comps.filter(([a, b]) => a > xa + 1e-9 && b < xb - 1e-9);
  // Period of the first bounded well, by the substitution x = c + r sin θ to remove the endpoint singularities.
  const period = (a: number, b: number) => {
    const c = (a + b) / 2;
    const r = (b - a) / 2;
    const m = 2000;
    let s = 0;
    for (let i = 0; i < m; i++) {
      const th = -Math.PI / 2 + (Math.PI * (i + 0.5)) / m;
      const x = c + r * Math.sin(th);
      const d = E - P.U(x);
      if (d > 0) s += (r * Math.cos(th)) / Math.sqrt(d);
    }
    return Math.SQRT2 * s * (Math.PI / m);
  };
  const levels = Array.from({ length: 9 }, (_, i) => P.e[0] + ((P.e[1] - P.e[0]) * (i + 0.5)) / 9);
  const branch = (e: number, sign: number) => (x: number) => {
    const d = e - P.U(x);
    return d >= 0 ? sign * Math.sqrt(2 * d) : NaN;
  };
  return (
    <Viz label="Phase portraits from the potential">
      <Controls>
        <Choice label="potential" options={Object.entries(POTS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="energy E" value={k} min={0} max={20} onChange={setK} format={() => fmt(E, 3)} />
      </Controls>
      <Plot xmin={xa} xmax={xb} ymin={P.e[0] - 0.4} ymax={P.e[1] + 0.3} width={520} height={180} label={`The potential ${P.text} and the energy level E = ${fmt(E, 3)}.`}>
        {(s) => (
          <>
            <path d={curve(P.U, xa, xb, s, 400)} fill="none" stroke="currentColor" strokeWidth={1.6} />
            <line x1={s.x(xa)} x2={s.x(xb)} y1={s.y(E)} y2={s.y(E)} stroke="var(--error)" strokeDasharray="5 3" />
          </>
        )}
      </Plot>
      <Plot xmin={xa} xmax={xb} ymin={-ymax} ymax={ymax} width={520} height={260} label="Level lines of the energy y²/2 + U(x) in the phase plane (x, y = x').">
        {(s) => (
          <>
            {levels.map((e) => (
              <g key={e}>
                <path d={curve(branch(e, 1), xa, xb, s, 800)} fill="none" stroke="currentColor" strokeOpacity={0.35} />
                <path d={curve(branch(e, -1), xa, xb, s, 800)} fill="none" stroke="currentColor" strokeOpacity={0.35} />
              </g>
            ))}
            <path d={curve(branch(E, 1), xa, xb, s, 1600)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve(branch(E, -1), xa, xb, s, 1600)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {P.text}. A particle with energy E = {fmt(E, 3)} can be only where U(x) ≤ E, and there its speed is |y| = √(2(E − U(x))): the blue phase curve is the level line of y²/2 + U(x).{" "}
        {bounded.length
          ? `Each well of the potential below the red line gives a closed phase curve; for the well between x = ${fmt(bounded[0][0], 3)} and ${fmt(bounded[0][1], 3)} the period of the oscillation is T = √2 ∫ dx/√(E − U) ≈ ${fmt(period(bounded[0][0], bounded[0][1]), 3)}.`
          : "No well is entirely below this energy, so the motion is not periodic: the particle comes in from one side and leaves again, or runs off for ever."}{" "}
        Minima of U are centres and maxima of U are saddles of the phase portrait; at the energy of a maximum the level line is a separatrix, and the period tends to infinity as E approaches it.
      </Readout>
    </Viz>
  );
}
