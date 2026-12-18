"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "xy" | "lin" | "dist";
const F: Record<Key, { name: string; f: (x: number, y: number) => number; g: (x: number, y: number) => [number, number] }> = {
  xy: { name: "f = xy", f: (x, y) => x * y, g: (x, y) => [y, x] },
  lin: { name: "f = x + 2y", f: (x, y) => x + 2 * y, g: () => [1, 2] },
  dist: { name: "f = (x − 2)² + y²", f: (x, y) => (x - 2) ** 2 + y * y, g: (x, y) => [2 * (x - 2), 2 * y] },
};

/** Lagrange's condition on the ellipse x²/4 + y² = 1: at a constrained extremum, ∇f is parallel to ∇g. */
export function MultiplierAngle() {
  const [key, setKey] = useState<Key>("xy");
  const [deg, setDeg] = useState(30);
  const { f, g } = F[key];
  const t = (deg * Math.PI) / 180;
  const p: [number, number] = [2 * Math.cos(t), Math.sin(t)];
  const gf = g(p[0], p[1]);
  const gg: [number, number] = [p[0] / 2, 2 * p[1]];
  const cross = gf[0] * gg[1] - gf[1] * gg[0];
  const T: [number, number] = [-2 * Math.sin(t), Math.cos(t)];
  const tl = Math.hypot(T[0], T[1]);
  const along = (gf[0] * T[0] + gf[1] * T[1]) / tl;
  const lambda = Math.abs(gg[0]) + Math.abs(gg[1]) > 1e-9 ? (gf[0] * gg[0] + gf[1] * gg[1]) / (gg[0] ** 2 + gg[1] ** 2) : 0;
  const vals = Array.from({ length: 360 }, (_, k) => f(2 * Math.cos((k * Math.PI) / 180), Math.sin((k * Math.PI) / 180)));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const sc = (v: [number, number], len: number): [number, number] => {
    const m = Math.hypot(v[0], v[1]) || 1;
    return [(v[0] / m) * len, (v[1] / m) * len];
  };
  const a = sc(gf, 0.9);
  const b = sc(gg, 0.6);
  return (
    <Viz label="Gradients at a constrained extremum">
      <Controls>
        <Choice<Key> label="Objective" value={key} onChange={setKey} options={(Object.keys(F) as Key[]).map((k) => ({ value: k, label: F[k].name }))} />
        <Stepper label="position on the ellipse (degrees)" value={deg} min={0} max={355} step={5} onChange={setDeg} />
      </Controls>
      <Plot xmin={-3.2} xmax={3.2} ymin={-2} ymax={2} width={420} height={270} label={`The ellipse x²/4 + y² = 1, the point at parameter ${deg} degrees, the direction of ∇f (solid) and of ∇g (dashed).`}>
        {(s) => (
          <>
            <path d={curve((x) => Math.sqrt(Math.max(0, 1 - (x * x) / 4)), -2, 2, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve((x) => -Math.sqrt(Math.max(0, 1 - (x * x) / 4)), -2, 2, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <line x1={s.x(p[0])} y1={s.y(p[1])} x2={s.x(p[0] + a[0])} y2={s.y(p[1] + a[1])} stroke="var(--success)" strokeWidth={2.5} />
            <line x1={s.x(p[0])} y1={s.y(p[1])} x2={s.x(p[0] + b[0])} y2={s.y(p[1] + b[1])} stroke="var(--error)" strokeWidth={2} strokeDasharray="5 4" />
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={5} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        f = {fmt(f(p[0], p[1]), 4)} (range on ellipse {fmt(lo, 3)} to {fmt(hi, 3)}) · rate along the ellipse {fmt(along, 4)} · ∇f × ∇g = {fmt(cross, 4)}
      </p>
      <Readout>
        {Math.abs(cross) < 0.02
          ? `∇f and ∇g are parallel here, ∇f = λ∇g with λ ≈ ${fmt(lambda, 3)}: f has no component along the ellipse, so its rate of change along the constraint is 0. This is a candidate for a constrained maximum or minimum.`
          : `∇f has a component ${fmt(along, 3)} along the tangent to the ellipse, so moving along the constraint ${along > 0 ? "increases" : "decreases"} f. A constrained extremum can only occur where that component vanishes, that is, where ∇f is a multiple of ∇g.`}
      </Readout>
    </Viz>
  );
}
