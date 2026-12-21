"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt } from "./ode";

type Case = { label: string; r: [number, number]; A: [[number, number], [number, number]]; text: string; note: string };

// x′ = x(r1 − a11 x − a12 y), y′ = y(r2 − a21 x − a22 y)
const CASES: Record<string, Case> = {
  exclusion: { label: "exclusion", r: [1, 1], A: [[1, 1.5], [0.6, 1]], text: "x′ = x(1 − x − 1.5y), y′ = y(1 − 0.6x − y)", note: "The nullcline of x lies below that of y: there is no coexistence point, and species y wins from every start with y > 0." },
  coexist: { label: "coexistence", r: [1, 1], A: [[1, 0.5], [0.5, 1]], text: "x′ = x(1 − x − 0.5y), y′ = y(1 − 0.5x − y)", note: "The nullclines cross with the x-nullcline steeper: the crossing is a sink and attracts every start with x, y > 0. Each species limits itself more than it limits the other." },
  bistable: { label: "bistability", r: [2, 3], A: [[1, 1], [2, 1]], text: "x′ = x(2 − x − y), y′ = y(3 − 2x − y)", note: "The nullclines cross at the saddle (1, 1). Its stable curve divides the quadrant into the basin of (2, 0) and the basin of (0, 3): one species always dies out, and which one depends on the initial state. Coexistence is possible only on the stable curve, so it is mathematically possible but practically never seen." },
};

/** Hirsch, Smale and Devaney section 11.3 and exercise 5 of chapter 11: competing species x′ = M(x, y)x, y′ = N(x, y)y. Every solution tends to an equilibrium, because within each basic region cut out by the nullclines both populations are monotone. The colours show which equilibrium each initial state tends to. */
export function CompetitionBasins({ example = "bistable" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[example] ? example : "bistable");
  const C = CASES[key];
  const [r1, r2] = C.r;
  const [[a, b], [c, d]] = C.A;
  const F = ([x, y]: Pt): Pt => [x * (r1 - a * x - b * y), y * (r2 - c * x - d * y)];
  const W = Math.max(r1 / a, r2 / d) * 1.25;
  const N = 28;
  const cells: { x: number; y: number; fate: number }[] = [];
  const eqs: Pt[] = [[r1 / a, 0], [0, r2 / d]];
  const det = a * d - b * c;
  if (det !== 0) {
    const xs = (r1 * d - b * r2) / det;
    const ys = (a * r2 - c * r1) / det;
    if (xs > 0 && ys > 0) eqs.push([xs, ys]);
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      let p: Pt = [((i + 0.5) * W) / N, ((j + 0.5) * W) / N];
      const h = 0.05;
      for (let n = 0; n < 1200; n++) {
        const k1 = F(p);
        const k2 = F([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
        p = [p[0] + h * k2[0], p[1] + h * k2[1]];
      }
      let best = 0;
      let dist = Infinity;
      eqs.forEach((e, m) => {
        const dd = Math.hypot(p[0] - e[0], p[1] - e[1]);
        if (dd < dist) {
          dist = dd;
          best = m;
        }
      });
      cells.push({ x: i, y: j, fate: dist < 0.2 ? best : -1 });
    }
  const colours = ["var(--link)", "var(--success)", "var(--error)"];
  const share = [0, 1, 2].map((m) => cells.filter((q) => q.fate === m).length / cells.length);
  return (
    <Viz label="Competing species and their basins">
      <Controls>
        <Choice label="case" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
      </Controls>
      <Plot xmin={0} xmax={W} ymin={0} ymax={W} width={400} height={400} label={`Initial states coloured by the equilibrium they tend to, for ${C.text}, with both nullclines.`}>
        {(s) => (
          <>
            {cells.map((q, i) =>
              q.fate < 0 ? null : (
                <rect key={i} x={s.x((q.x * W) / N)} y={s.y(((q.y + 1) * W) / N)} width={s.x(W / N) - s.x(0)} height={s.y(0) - s.y(W / N)} fill={colours[q.fate]} fillOpacity={0.3} />
              ),
            )}
            <path d={curve((x) => (r1 - a * x) / b, 0, r1 / a, s, 2)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={curve((x) => (r2 - c * x) / d, 0, Math.min(W, r2 / c), s, 2)} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="6 4" />
            {eqs.map((e, m) => (
              <circle key={m} cx={s.x(e[0])} cy={s.y(e[1])} r={5} fill={colours[m]} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {C.text}. {C.note} Shares of the window: {share[0] > 0 ? `${fmt(100 * share[0], 0)}% to (${fmt(eqs[0][0], 2)}, 0)` : "none to x alone"}, {share[1] > 0 ? `${fmt(100 * share[1], 0)}% to (0, ${fmt(eqs[1][1], 2)})` : "none to y alone"}
        {eqs.length > 2 ? `, ${fmt(100 * share[2], 0)}% to the coexistence point (${fmt(eqs[2][0], 2)}, ${fmt(eqs[2][1], 2)})` : ""}.
      </Readout>
    </Viz>
  );
}
