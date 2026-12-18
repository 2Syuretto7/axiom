"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "smooth" | "cone" | "bad";
const F: Record<Key, { name: string; f: (x: number, y: number) => number; a: [number, number] }> = {
  smooth: { name: "x² + 3xy at (1, 0)", f: (x, y) => x * x + 3 * x * y, a: [1, 0] },
  cone: { name: "√(x² + y²) at (0, 0)", f: (x, y) => Math.hypot(x, y), a: [0, 0] },
  bad: { name: "xy²/(x² + y⁴) at (0, 0)", f: (x, y) => (x === 0 && y === 0 ? 0 : (x * y * y) / (x * x + y ** 4)), a: [0, 0] },
};

/** The derivative of f at a with respect to y: the slope at h = 0 of the one-variable function g(h) = f(a + hy). */
export function DirectionalTrace() {
  const [key, setKey] = useState<Key>("smooth");
  const [deg, setDeg] = useState(30);
  const [hexp, setHexp] = useState(1);
  const { f, a, name } = F[key];
  const th = (deg * Math.PI) / 180;
  const u: [number, number] = [Math.cos(th), Math.sin(th)];
  const g = (h: number) => f(a[0] + h * u[0], a[1] + h * u[1]) - f(a[0], a[1]);
  const h = Math.pow(10, -hexp);
  const q = g(h) / h;
  const exact =
    key === "smooth"
      ? 2 * u[0] + 3 * u[1]
      : key === "cone"
        ? NaN
        : Math.abs(u[0]) < 1e-12
          ? 0
          : (u[1] * u[1]) / u[0];
  const vals = Array.from({ length: 81 }, (_, i) => g(-1 + i / 40));
  const top = Math.max(1, ...vals.map(Math.abs));
  return (
    <Viz label="Directional derivatives as slopes of slices">
      <Controls>
        <Choice<Key> label="f" value={key} onChange={setKey} options={(Object.keys(F) as Key[]).map((k) => ({ value: k, label: F[k].name }))} />
        <Stepper label="direction (degrees)" value={deg} min={0} max={350} step={10} onChange={setDeg} />
        <Stepper label="h = 10^−n, n" value={hexp} min={0} max={6} onChange={setHexp} />
      </Controls>
      <Plot xmin={-1} xmax={1} ymin={-1.1} ymax={1.1} height={260} label={`The slice g(h) = f(a + hu) − f(a) for f = ${name}, along the unit vector at ${deg} degrees, scaled to fit.`}>
        {(s) => (
          <>
            <path d={curve((t) => g(t) / top, -1, 1, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {Number.isFinite(exact) && <path d={curve((t) => (exact * t) / top, -1, 1, s)} fill="none" stroke="var(--success)" strokeDasharray="5 4" />}
            <circle cx={s.x(Math.min(h, 1))} cy={s.y(g(Math.min(h, 1)) / top)} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        u = ({fmt(u[0], 3)}, {fmt(u[1], 3)}) · [f(a + hu) − f(a)]/h = {fmt(q, 5)} · limit {Number.isFinite(exact) ? fmt(exact, 5) : "does not exist"}
      </p>
      <Readout>
        {key === "smooth"
          ? `Here f is differentiable, so f′(a; u) = ∇f(a)·u = (2, 3)·u = ${fmt(exact, 4)}: every directional derivative is read off one vector, and the slices fit together into a tangent plane.`
          : key === "cone"
            ? `The cone has a corner at the origin: each slice is |h|, with slope +1 on one side and −1 on the other. No directional derivative exists, though f is continuous.`
            : `Every directional derivative exists (it is u₂²/u₁, or 0 when u₁ = 0), yet f is not even continuous at 0: along the parabola x = y² it equals 1/2. Directional derivatives in all directions do not give differentiability; the total derivative asks for more.`}
      </Readout>
    </Viz>
  );
}
