"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

/** Strogatz section 7.3: trapping regions and the Poincaré–Bendixson theorem. On the boundary of the shaded region the field points inward (green ticks), and the region contains no equilibrium, so every solution in it must approach a closed orbit inside it. */
export function TrappingRegion({ system = "annulus" }: Record<string, string>) {
  const [key, setKey] = useState(system === "glycolysis" ? "glycolysis" : "annulus");
  const [k, setK] = useState(5);
  if (key === "annulus") {
    const mu = k / 10;
    const F = ([x, y]: Pt): Pt => {
      const r = Math.hypot(x, y);
      const th = Math.atan2(y, x);
      const dr = r * (1 - r * r) + mu * r * Math.cos(th);
      return [dr * Math.cos(th) - r * Math.sin(th), dr * Math.sin(th) + r * Math.cos(th)];
    };
    const rmin = mu < 1 ? 0.999 * Math.sqrt(1 - mu) : 0;
    const rmax = 1.001 * Math.sqrt(1 + mu);
    const ticks = (R: number) =>
      Array.from({ length: 24 }, (_, i) => {
        const th = (2 * Math.PI * i) / 24;
        const p: Pt = [R * Math.cos(th), R * Math.sin(th)];
        const v = F(p);
        const n = Math.hypot(v[0], v[1]);
        return { p, d: [v[0] / n, v[1] / n] as Pt, inward: R === rmin ? v[0] * p[0] + v[1] * p[1] > 0 : v[0] * p[0] + v[1] * p[1] < 0 };
      });
    const all = [...(rmin > 0 ? ticks(rmin) : []), ...ticks(rmax)];
    const t1 = rk2(F, [0.15, 0], 0.01, 3000, 50);
    const t2 = rk2(F, [1.9, 0.3], 0.01, 3000, 50);
    const W = 2;
    return (
      <Viz label="A trapping region for a closed orbit">
        <Controls>
          <Choice label="system" options={[{ value: "annulus", label: "perturbed circle" }, { value: "glycolysis", label: "glycolysis" }]} value={key} onChange={setKey} />
          <Stepper label="μ" value={k} min={0} max={12} onChange={setK} format={(v) => fmt(v / 10, 1)} />
        </Controls>
        <Plot xmin={-W} xmax={W} ymin={-W} ymax={W} width={340} height={340} label={`The annulus ${fmt(rmin, 3)} ≤ r ≤ ${fmt(rmax, 3)} and two solutions of r′ = r(1 − r²) + μr cos θ, θ′ = 1 with μ = ${fmt(mu, 1)}.`}>
          {(s) => (
            <>
              <circle cx={s.x(0)} cy={s.y(0)} r={s.x(rmax) - s.x(0)} fill="var(--success)" fillOpacity={0.12} stroke="currentColor" strokeOpacity={0.5} />
              {rmin > 0 && <circle cx={s.x(0)} cy={s.y(0)} r={s.x(rmin) - s.x(0)} fill="var(--canvas)" fillOpacity={1} stroke="currentColor" strokeOpacity={0.5} />}
              {all.map((t, i) => (
                <line key={i} x1={s.x(t.p[0])} y1={s.y(t.p[1])} x2={s.x(t.p[0] + 0.2 * t.d[0])} y2={s.y(t.p[1] + 0.2 * t.d[1])} stroke={t.inward ? "var(--success)" : "var(--error)"} strokeWidth={2} />
              ))}
              <polyline points={pts(t1, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
              <polyline points={pts(t2, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
            </>
          )}
        </Plot>
        <Readout>
          r′ = r(1 − r²) + μr cos θ, θ′ = 1 with μ = {fmt(mu, 1)}.{" "}
          {mu < 1
            ? `On the inner circle r = ${fmt(rmin, 3)}, r′ ≥ r(1 − r² − μ) > 0, and on the outer circle r = ${fmt(rmax, 3)}, r′ ≤ r(1 − r² + μ) < 0. The annulus traps solutions and has no equilibria (θ′ = 1), so it contains a closed orbit; both solutions shown approach it.`
            : "For μ ≥ 1 the inner circle can no longer be chosen this way, since 1 − μ ≤ 0. The estimate fails, though the closed orbit still exists for μ a little above 1: the trapping-region argument gives a sufficient condition only."}
        </Readout>
      </Viz>
    );
  }
  // Glycolysis (Strogatz example 7.3.2): x′ = −x + ay + x²y, y′ = b − ay − x²y.
  const a = 0.08;
  const b = 0.3 + (k / 12) * 0.9;
  const F = ([x, y]: Pt): Pt => [-x + a * y + x * x * y, b - a * y - x * x * y];
  const xs = b;
  const ys = b / (a + b * b);
  const tr = -(b ** 4 + (2 * a - 1) * b * b + (a + a * a)) / (a + b * b);
  // The diagonal of slope −1 from (b, b/a) meets the nullcline y = x/(a + x²) at x = xc, found by bisection.
  let lo = b;
  let hi = b + b / a;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (b + b / a - m > m / (a + m * m)) lo = m;
    else hi = m;
  }
  const xc = (lo + hi) / 2;
  const poly: Pt[] = [
    [0, 0],
    [0, b / a],
    [b, b / a],
    [xc, b + b / a - xc],
    [xc, 0],
  ];
  const t1 = rk2(F, [xs + 0.05, ys], 0.02, 4000, 50);
  const t2 = rk2(F, [0.3, 0.3], 0.02, 4000, 50);
  const X = xc * 1.05;
  const Y = (b / a) * 1.05;
  return (
    <Viz label="A trapping region for a closed orbit">
      <Controls>
        <Choice label="system" options={[{ value: "annulus", label: "perturbed circle" }, { value: "glycolysis", label: "glycolysis" }]} value={key} onChange={setKey} />
        <Stepper label="b" value={k} min={0} max={12} onChange={setK} format={(v) => fmt(0.3 + (v / 12) * 0.9, 3)} />
      </Controls>
      <Plot xmin={0} xmax={X} ymin={0} ymax={Y} width={340} height={340} label={`Solutions of the glycolysis model with a = 0.08 and b = ${fmt(b, 3)}, and the equilibrium (${fmt(xs, 3)}, ${fmt(ys, 3)}).`}>
        {(s) => (
          <>
            <polygon points={pts(poly, s)} fill="var(--success)" fillOpacity={0.1} stroke="currentColor" strokeOpacity={0.4} />
            <polyline points={pts(t1, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
            <polyline points={pts(t2, s)} fill="none" stroke="var(--link)" strokeWidth={1.3} />
            <circle cx={s.x(xs)} cy={s.y(ys)} r={4} fill={tr < 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.5} />
          </>
        )}
      </Plot>
      <Readout>
        x′ = −x + ay + x²y, y′ = b − ay − x²y with a = 0.08, b = {fmt(b, 3)}. The shaded pentagon traps solutions (on its slanted side x′ + y′ = b − x is negative, so the flow crosses it inwards). The only equilibrium is (b, b/(a + b²)) = ({fmt(xs, 3)}, {fmt(ys, 3)}), where the trace of the Jacobian is {fmt(tr, 3)}.{" "}
        {tr > 0
          ? "It is positive, so the equilibrium is a repeller; cutting a small disc round it out of the pentagon leaves a trapping region with no equilibrium, which must contain a closed orbit. Both solutions approach it: the oscillations of glycolysis."
          : "It is negative, so the equilibrium is stable and solutions settle down to it: no oscillation."}
      </Readout>
    </Viz>
  );
}
