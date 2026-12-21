"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; note: string };

const CASES: Record<string, Case> = {
  saddle: { label: "saddle", F: ([x, y]) => [x, -y], text: "(x, −y)", note: "A saddle has index −1." },
  node: { label: "node", F: ([x, y]) => [-x, -2 * y], text: "(−x, −2y)", note: "Sinks, sources, spirals and centres all have index +1." },
  centre: { label: "centre", F: ([x, y]) => [-y, x], text: "(−y, x)", note: "Sinks, sources, spirals and centres all have index +1." },
  dipole: { label: "index 2", F: ([x, y]) => [x * x - y * y, 2 * x * y], text: "(x² − y², 2xy)", note: "This is z ↦ z²: the field turns twice as fast as the loop, so the index of its equilibrium is 2." },
  monkey: { label: "index −2", F: ([x, y]) => [x * x - y * y, -2 * x * y], text: "(x² − y², −2xy)", note: "This is z ↦ z̄²: the field turns twice, the wrong way, so the index is −2." },
  pair: { label: "saddle and node", F: ([x, y]) => [x * x - 1, -y], text: "(x² − 1, −y)", note: "A sink at (−1, 0) and a saddle at (1, 0): a loop round both has index 1 + (−1) = 0, the index of a loop round no equilibrium at all. This is why such a pair can annihilate in a saddle-node bifurcation." },
};

/** Strogatz section 6.8: the index of a closed curve. Walk once round the circle (counterclockwise) and watch the arrow of the field turn; the index is the net number of counterclockwise turns. It does not change as the curve is moved without crossing an equilibrium, so it measures the equilibria inside. */
export function IndexLoop({ field = "saddle" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[field] ? field : "saddle");
  const C = CASES[key];
  const [cx, setCx] = useState(0);
  const [r, setR] = useState(7);
  const centre: Pt = [cx / 4, 0];
  const R = r / 5;
  const N = 720;
  let turn = 0;
  const v0 = C.F([centre[0] + R, centre[1]]);
  let prev = Math.atan2(v0[1], v0[0]);
  for (let i = 1; i <= N; i++) {
    const th = (2 * Math.PI * i) / N;
    const v = C.F([centre[0] + R * Math.cos(th), centre[1] + R * Math.sin(th)]);
    const a = Math.atan2(v[1], v[0]);
    let d = a - prev;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    turn += d;
    prev = a;
  }
  const index = Math.round(turn / (2 * Math.PI));
  const arrows = Array.from({ length: 24 }, (_, i) => {
    const th = (2 * Math.PI * i) / 24;
    const p: Pt = [centre[0] + R * Math.cos(th), centre[1] + R * Math.sin(th)];
    const v = C.F(p);
    const n = Math.hypot(v[0], v[1]) || 1;
    return { p, d: [v[0] / n, v[1] / n] as Pt };
  });
  const W = 2.6;
  return (
    <Viz label="The index of a closed curve">
      <Controls>
        <Choice label="field" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="centre x" value={cx} min={-6} max={6} onChange={setCx} format={(v) => fmt(v / 4, 2)} />
        <Stepper label="radius" value={r} min={1} max={10} onChange={setR} format={(v) => fmt(v / 5, 1)} />
      </Controls>
      <Plot xmin={-W} xmax={W} ymin={-W} ymax={W} width={340} height={340} label={`The field ${C.text} along a circle of radius ${fmt(R, 1)} centred at (${fmt(centre[0], 2)}, 0).`}>
        {(s) => (
          <>
            <circle cx={s.x(centre[0])} cy={s.y(centre[1])} r={s.x(R) - s.x(0)} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            {arrows.map((a, i) => (
              <line key={i} x1={s.x(a.p[0])} y1={s.y(a.p[1])} x2={s.x(a.p[0] + 0.3 * a.d[0])} y2={s.y(a.p[1] + 0.3 * a.d[1])} stroke={i === 0 ? "var(--error)" : "var(--link)"} strokeWidth={i === 0 ? 2.6 : 1.8} />
            ))}
            {key === "pair" ? (
              <>
                <circle cx={s.x(-1)} cy={s.y(0)} r={4} fill="currentColor" />
                <circle cx={s.x(1)} cy={s.y(0)} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} />
              </>
            ) : (
              <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="currentColor" />
            )}
          </>
        )}
      </Plot>
      <Readout>
        Going once round the circle counterclockwise, starting at the red arrow, the field {C.text} turns through {fmt(turn / (2 * Math.PI), 3)} full turns, so the index of the curve is {String(index).replace("-", "−")}. {C.note}
      </Readout>
    </Viz>
  );
}
