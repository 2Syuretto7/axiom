"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; window: [number, number, number, number]; reversible: boolean; range: [number, number]; note: string };

const CASES: Record<string, Case> = {
  strogatz: {
    label: "x′ = y − y³",
    F: ([x, y]) => [y - y * y * y, -x - y * y],
    text: "x′ = y − y³, y′ = −x − y²",
    window: [-2, 2, -2, 2],
    reversible: true,
    range: [-0.9, 0.7],
    note: "Replacing t by −t and y by −y leaves the equations unchanged, so the mirror image of a solution in the x-axis is a solution run backwards. A solution that crosses the x-axis twice is therefore symmetric and closed: the linear centre at the origin is a true centre.",
  },
  pendulum: {
    label: "pendulum",
    F: ([x, y]) => [y, -Math.sin(x)],
    text: "θ′ = v, v′ = −sin θ",
    window: [-4, 4, -3, 3],
    reversible: true,
    range: [0.4, 3.6],
    note: "Newton's equation x″ = f(x) is always reversible, since it contains no odd derivatives: the mirror image of every orbit is an orbit.",
  },
  damped: {
    label: "damped pendulum",
    F: ([x, y]) => [y, -Math.sin(x) - 0.25 * y],
    text: "θ′ = v, v′ = −sin θ − 0.25v",
    window: [-4, 4, -3, 3],
    reversible: false,
    range: [0.4, 3.6],
    note: "Friction breaks the symmetry: the mirror image (dashed) of a solution run backwards is not a solution, and the orbit spirals in instead of closing.",
  },
};

/** Strogatz section 6.6: reversible systems. The system is reversible if it is unchanged by t ↦ −t, y ↦ −y. The solid curve is a solution; the dashed curve is its mirror image in the x-axis. For a reversible system the mirror image is the same orbit traversed backwards, so an orbit that meets the x-axis twice must close up. */
export function ReversibleMirror({ system = "strogatz" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[system] ? system : "strogatz");
  const C = CASES[key];
  const [x0, x1, y0, y1] = C.window;
  const [k, setK] = useState(4);
  const start: Pt = [C.range[0] + ((C.range[1] - C.range[0]) * k) / 8, 0];
  const inside = ([x, y]: Pt) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const traj = rk2(C.F, start, 0.01, 1400, 50).filter(inside);
  const mirror = traj.map(([x, y]): Pt => [x, -y]);
  // The first return to the x-axis, where the orbit closes up if the system is reversible.
  let ret: Pt | null = null;
  for (let i = 5; i < traj.length; i++)
    if (traj[i - 1][1] * traj[i][1] < 0) {
      ret = traj[i];
      break;
    }
  return (
    <Viz label="Reversible systems and their mirror images">
      <Controls>
        <Choice label="system" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="start x" value={k} min={0} max={8} onChange={setK} format={(v) => fmt(C.range[0] + ((C.range[1] - C.range[0]) * v) / 8, 2)} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={380} height={340} label={`A solution of ${C.text} from (${fmt(start[0], 2)}, 0) and its mirror image in the x-axis.`}>
        {(s) => (
          <>
            <line x1={s.x(x0)} y1={s.y(0)} x2={s.x(x1)} y2={s.y(0)} stroke="currentColor" strokeOpacity={0.3} />
            <polyline points={pts(mirror, s)} fill="none" stroke="var(--error)" strokeWidth={1.6} strokeDasharray="5 4" />
            <polyline points={pts(traj, s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            <circle cx={s.x(start[0])} cy={s.y(0)} r={4} fill="var(--link)" />
            {ret && <circle cx={s.x(ret[0])} cy={s.y(0)} r={4} fill="none" stroke="var(--link)" strokeWidth={1.5} />}
          </>
        )}
      </Plot>
      <Readout>
        {C.text}. Starting on the x-axis at {fmt(start[0], 2)}, the solution next crosses the axis at {ret ? fmt(ret[0], 3) : "no point in the window"}.{key === "strogatz" ? " Starts beyond about 0.37 lie outside the region of closed orbits, which is bounded by orbits joining the saddles (−1, ±1)." : ""} {C.note}
      </Readout>
    </Viz>
  );
}
