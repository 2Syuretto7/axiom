"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Case = { label: string; F: (p: Pt) => Pt; text: string; exact?: (y: number) => number };

const CASES: Record<string, Case> = {
  quadratic: { label: "x′ = x + y²", F: ([x, y]) => [x + y * y, -y], text: "x′ = x + y², y′ = −y", exact: (y) => -(y * y) / 3 },
  coupled: { label: "coupled", F: ([x, y]) => [x + y * y + x * y, -2 * y + x * x], text: "x′ = x + y² + xy, y′ = −2y + x²" },
};

/** Hirsch, Smale and Devaney section 8.3: the proof of the stable curve theorem. Points on the top edge of a small box around a saddle either leave through the left side (red) or the right side (green); both sets are open, so something in between never leaves, and bisection finds it. Its solution runs into the saddle along the stable curve. */
export function StableCurve({ system = "quadratic" }: Record<string, string>) {
  const [key, setKey] = useState(CASES[system] ? system : "quadratic");
  const C = CASES[key];
  const [k, setK] = useState(5);
  const e = k / 10;
  // −1 if the solution from (x, e) leaves the box through x = −e, +1 through x = +e, 0 if it stays in for the whole run.
  const exit = (x0: number) => {
    let p: Pt = [x0, e];
    const h = 0.01;
    for (let i = 0; i < 3000; i++) {
      const k1 = C.F(p);
      const k2 = C.F([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
      const k3 = C.F([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]);
      const k4 = C.F([p[0] + h * k3[0], p[1] + h * k3[1]]);
      p = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      if (Math.abs(p[0]) > e) return Math.sign(p[0]);
    }
    return 0;
  };
  const samples = Array.from({ length: 31 }, (_, i) => {
    const x = -e + (2 * e * i) / 30;
    return { x, side: exit(x) };
  });
  let lo = -e;
  let hi = e;
  for (let j = 0; j < 40; j++) {
    const m = (lo + hi) / 2;
    if (exit(m) < 0) lo = m;
    else hi = m;
  }
  const xs = (lo + hi) / 2;
  const orbit = rk2(C.F, [xs, e], 0.01, 1500, 10).filter(([x, y]) => Math.abs(x) <= e && Math.abs(y) <= e);
  const others = samples.filter((_, i) => i % 6 === 3).map((q) => rk2(C.F, [q.x, e], 0.01, 800, 10).filter(([x, y]) => Math.abs(x) <= 1.2 * e && Math.abs(y) <= 1.2 * e));
  const W = 1.2 * e;
  return (
    <Viz label="Finding the stable curve of a saddle">
      <Controls>
        <Choice label="system" options={Object.entries(CASES).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="box half-width ε" value={k} min={1} max={10} onChange={setK} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-W} xmax={W} ymin={-W} ymax={W} width={360} height={360} label={`The box of half-width ${fmt(e, 1)} about the saddle of ${C.text}, starting points on its top edge coloured by the side they leave through, and the solution that never leaves.`}>
        {(s) => (
          <>
            <rect x={s.x(-e)} y={s.y(e)} width={s.x(e) - s.x(-e)} height={s.y(-e) - s.y(e)} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            <line x1={s.x(0)} y1={s.y(-W)} x2={s.x(0)} y2={s.y(W)} stroke="currentColor" strokeOpacity={0.3} strokeDasharray="4 3" />
            {others.map((o, i) => (
              <polyline key={i} points={pts(o, s)} fill="none" stroke="currentColor" strokeOpacity={0.45} />
            ))}
            {C.exact && (
              <polyline
                points={pts(Array.from({ length: 41 }, (_, i): Pt => { const y = -e + (2 * e * i) / 40; return [C.exact!(y), y]; }), s)}
                fill="none"
                stroke="var(--success)"
                strokeOpacity={0.6}
                strokeWidth={4}
              />
            )}
            <polyline points={pts(orbit, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {samples.map((q, i) => (
              <circle key={i} cx={s.x(q.x)} cy={s.y(e)} r={3} fill={q.side < 0 ? "var(--error)" : q.side > 0 ? "var(--success)" : "var(--link)"} />
            ))}
            <circle cx={s.x(0)} cy={s.y(0)} r={3} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        {C.text}. Of the starting points on the top edge, red ones leave to the left and green ones to the right. Bisection between them finds x = {fmt(xs, 5)}, whose solution (blue) never leaves and runs into the saddle, tangent to the stable line of the linearisation (dashed).{" "}
        {C.exact ? `Here the stable curve is known exactly, x = −y²/3 (thick green), which gives ${fmt(C.exact(e), 5)} at y = ε.` : "As ε shrinks, the point found moves like a multiple of ε², since the curve is tangent to the y-axis."}
      </Readout>
    </Viz>
  );
}
