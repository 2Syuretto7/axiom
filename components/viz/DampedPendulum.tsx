"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, contour, pts, rk2 } from "./ode";

/** Strogatz section 6.7 and Hirsch, Smale and Devaney section 9.2: the pendulum θ″ + bθ′ + sin θ = 0 on the cylinder. Without friction the energy levels (grey) are the orbits: librations inside the separatrix, rotations outside. With friction the energy falls, and a pendulum launched fast enough goes over the top a number of times before settling into an oscillation about some rest position. */
export function DampedPendulum({ friction = "2" }: Record<string, string>) {
  const [b, setB] = useState(Math.min(10, Math.max(0, Number(friction) || 0)));
  const [v, setV] = useState(30);
  const damping = b / 10;
  const F = ([x, y]: Pt): Pt => [y, -Math.sin(x) - damping * y];
  const v0 = v / 10;
  const traj = rk2(F, [0, v0], 0.01, 6000, 1e3);
  const end = traj[traj.length - 1];
  const turns = Math.round(end[0] / (2 * Math.PI));
  const E = (x: number, y: number) => (y * y) / 2 + 1 - Math.cos(x);
  const W: [number, number, number, number] = [-Math.PI, 7 * Math.PI, -4.5, 4.5];
  const levels = [0.3, 0.9, 1.5, 2, 2.6, 3.6, 5, 7];
  const segs = levels.flatMap((c) => contour(E, W, c, 120).map((q) => ({ q, sep: c === 2 })));
  return (
    <Viz label="The pendulum, with and without friction">
      <Controls>
        <Stepper label="friction b" value={b} min={0} max={10} onChange={setB} format={(x) => fmt(x / 10, 1)} />
        <Stepper label="launch speed" value={v} min={2} max={45} onChange={setV} format={(x) => fmt(x / 10, 1)} />
      </Controls>
      <Plot xmin={W[0]} xmax={W[1]} ymin={W[2]} ymax={W[3]} width={520} height={260} label={`Energy levels of the frictionless pendulum and the solution of θ″ + ${fmt(damping, 1)}θ′ + sin θ = 0 launched from θ = 0 with speed ${fmt(v0, 1)}.`}>
        {(s) => (
          <>
            {segs.map(({ q: [a, c, d, e], sep }, i) => (
              <line key={i} x1={s.x(a)} y1={s.y(c)} x2={s.x(d)} y2={s.y(e)} stroke={sep ? "var(--error)" : "currentColor"} strokeOpacity={sep ? 0.7 : 0.35} />
            ))}
            {[1, 3, 5].map((k) => (
              <line key={`u${k}`} x1={s.x(k * Math.PI)} y1={s.y(W[2])} x2={s.x(k * Math.PI)} y2={s.y(W[3])} stroke="currentColor" strokeOpacity={0.15} strokeDasharray="3 4" />
            ))}
            <polyline points={pts(traj.filter(([x]) => x <= W[1]), s)} fill="none" stroke="var(--link)" strokeWidth={1.7} />
            <circle cx={s.x(0)} cy={s.y(v0)} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {damping === 0
          ? `Without friction the energy ${fmt(v0 * v0 / 2, 3)} is conserved. ${v0 * v0 / 2 > 2 ? "It exceeds 2, the energy of the upright position, so the pendulum goes over the top for ever: a rotation, which is a closed orbit on the cylinder." : v0 * v0 / 2 < 2 ? "It is below 2, the energy of the upright position, so the pendulum swings back and forth: a libration." : "It equals 2, so the pendulum creeps up towards the upright position for ever: the separatrix."}`
          : `With friction ${fmt(damping, 1)}, the pendulum goes over the top ${turns} time${turns === 1 ? "" : "s"} and then settles towards the rest position θ = ${turns === 0 ? "0" : `${2 * turns}π`}, spiralling into it. The rest positions are spiral sinks and the upright positions (dashed lines) are saddles.`}
      </Readout>
    </Viz>
  );
}
