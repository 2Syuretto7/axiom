"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Key = "projectile" | "circle" | "spinup" | "cycloid" | "ellipse";
type V2 = [number, number];

const PATHS: Record<Key, { label: string; formula: string; r: (t: number) => V2; v: (t: number) => V2; a: (t: number) => V2; t0: number; t1: number; box: [number, number, number, number]; k: number }> = {
  projectile: { label: "projectile", formula: "⟨8t, 8t − 4.9t²⟩", r: (t) => [8 * t, 8 * t - 4.9 * t * t], v: (t) => [8, 8 - 9.8 * t], a: () => [0, -9.8], t0: 0, t1: 1.63, box: [-1, 14, -2, 6], k: 0.25 },
  circle: { label: "steady circle", formula: "⟨3 cos t, 3 sin t⟩", r: (t) => [3 * Math.cos(t), 3 * Math.sin(t)], v: (t) => [-3 * Math.sin(t), 3 * Math.cos(t)], a: (t) => [-3 * Math.cos(t), -3 * Math.sin(t)], t0: 0, t1: 2 * Math.PI, box: [-5, 5, -4.5, 4.5], k: 0.5 },
  spinup: { label: "speeding-up circle", formula: "⟨3 cos(t²/2), 3 sin(t²/2)⟩", r: (t) => [3 * Math.cos((t * t) / 2), 3 * Math.sin((t * t) / 2)], v: (t) => [-3 * t * Math.sin((t * t) / 2), 3 * t * Math.cos((t * t) / 2)], a: (t) => [-3 * Math.sin((t * t) / 2) - 3 * t * t * Math.cos((t * t) / 2), 3 * Math.cos((t * t) / 2) - 3 * t * t * Math.sin((t * t) / 2)], t0: 0, t1: 2.5, box: [-5, 5, -4.5, 4.5], k: 0.25 },
  cycloid: { label: "cycloid (rolling wheel)", formula: "⟨t − sin t, 1 − cos t⟩", r: (t) => [t - Math.sin(t), 1 - Math.cos(t)], v: (t) => [1 - Math.cos(t), Math.sin(t)], a: (t) => [Math.sin(t), Math.cos(t)], t0: 0, t1: 4 * Math.PI, box: [-0.5, 13, -2, 4], k: 0.8 },
  ellipse: { label: "ellipse", formula: "⟨4 cos t, 2 sin t⟩", r: (t) => [4 * Math.cos(t), 2 * Math.sin(t)], v: (t) => [-4 * Math.sin(t), 2 * Math.cos(t)], a: (t) => [-4 * Math.cos(t), -2 * Math.sin(t)], t0: 0, t1: 2 * Math.PI, box: [-6, 6, -4, 4], k: 0.4 },
};

/** Acceleration split into a tangential part (changing speed) and a normal part (changing direction). */
export function AccelerationParts() {
  const [key, setKey] = useState<Key>("projectile");
  const [frac, setFrac] = useState(30);
  const p = PATHS[key];
  const t = p.t0 + ((p.t1 - p.t0) * frac) / 100;
  const [x, y] = p.r(t);
  const [vx, vy] = p.v(t);
  const [ax, ay] = p.a(t);
  const speed = Math.hypot(vx, vy);
  const T: V2 = speed > 1e-9 ? [vx / speed, vy / speed] : [0, 0];
  const aT = ax * T[0] + ay * T[1];
  const tang: V2 = [aT * T[0], aT * T[1]];
  const norm: V2 = [ax - tang[0], ay - tang[1]];
  const aN = Math.hypot(norm[0], norm[1]);
  const kappa = speed > 1e-9 ? Math.abs(vx * ay - vy * ax) / speed ** 3 : NaN;
  const k = p.k;
  const [xmin, xmax, ymin, ymax] = p.box;
  return (
    <Viz label="Tangential and normal acceleration">
      <Controls>
        <Choice label="path" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(PATHS) as Key[]).map((q) => ({ value: q, label: PATHS[q].label }))} />
        <Stepper label="t" value={frac} min={0} max={100} step={2} onChange={setFrac} format={() => fmt(t, 3)} />
      </Controls>
      <p className="mono-line">
        r(t) = {p.formula} · v = ⟨{fmt(vx, 3)}, {fmt(vy, 3)}⟩, speed {fmt(speed, 3)} · a = ⟨{fmt(ax, 3)}, {fmt(ay, 3)}⟩
      </p>
      <p className="mono-line">
        <span className="hot">a_T = a · T = {fmt(aT, 3)}</span> (speed {Math.abs(aT) < 1e-9 ? "steady" : aT > 0 ? "increasing" : "decreasing"}) · <span className="hot">a_N = {fmt(aN, 3)}</span>
        {Number.isFinite(kappa) ? ` = κ·speed² = ${fmt(kappa, 3)} × ${fmt(speed * speed, 3)}` : " (the object is momentarily at rest)"}
      </p>
      <Plot xmin={xmin} xmax={xmax} ymin={ymin} ymax={ymax} width={480} height={Math.round((480 * (ymax - ymin)) / (xmax - xmin))} label={`The path ${p.formula} with velocity and acceleration at t = ${fmt(t, 3)}.`}>
        {(s) => {
          const pts: string[] = [];
          for (let i = 0; i <= 300; i++) {
            const [a, b] = p.r(p.t0 + ((p.t1 - p.t0) * i) / 300);
            pts.push(`${i ? "L" : "M"}${s.x(a).toFixed(1)},${s.y(b).toFixed(1)}`);
          }
          return (
            <>
              <path d={pts.join("")} fill="none" stroke="var(--link)" strokeWidth={2} />
              <Arrow s={s} x0={x} y0={y} x1={x + k * vx} y1={y + k * vy} color="var(--error)" />
              <Arrow s={s} x0={x} y0={y} x1={x + k * ax} y1={y + k * ay} color="var(--success)" width={2.6} />
              <Arrow s={s} x0={x} y0={y} x1={x + k * tang[0]} y1={y + k * tang[1]} color="var(--success)" width={1.4} dash="4 3" />
              <Arrow s={s} x0={x} y0={y} x1={x + k * norm[0]} y1={y + k * norm[1]} color="currentColor" width={1.4} dash="4 3" />
              <circle cx={s.x(x)} cy={s.y(y)} r={4} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>{`Red: velocity, tangent to the path. Green: acceleration. Its dashed green part runs along the path and changes the speed; its dashed dark part points into the bend and changes the direction. The normal part always equals κ × speed²: at the same speed, a tighter bend needs more sideways push, and at twice the speed the same bend needs four times as much. On the steady circle there is no tangential part at all.`}</Readout>
    </Viz>
  );
}
