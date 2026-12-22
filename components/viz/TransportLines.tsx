"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const PROFILES: Record<string, { label: string; g: (s: number) => number }> = {
  sine: { label: "g(s) = sin s", g: (s) => Math.sin(s) },
  square: { label: "g(s) = s²/4", g: (s) => (s * s) / 4 },
  step: { label: "g(s) = s/√(1 + s²)", g: (s) => s / Math.sqrt(1 + s * s) },
};

/** Apostol, Volume 2, Theorem 9.1: the solutions of a f_x + b f_y = 0 are f(x, y) = g(bx − ay), so f is constant along every line in the direction (a, b). Lines are coloured by the value of f. */
export function TransportLines() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [p, setP] = useState("sine");
  const g = PROFILES[p].g;
  const len = Math.hypot(a, b);
  const still = len === 0;
  const R = 6;
  const lines: { d: number; v: number }[] = [];
  if (!still) for (let d = -R; d <= R + 1e-9; d += 0.25) lines.push({ d, v: g(d * len) });
  return (
    <Viz label="Solutions of a ∂f/∂x + b ∂f/∂y = 0">
      <Controls>
        <Stepper label="a" value={a} min={-4} max={4} onChange={setA} />
        <Stepper label="b" value={b} min={-4} max={4} onChange={setB} />
        <Choice label="profile" options={Object.entries(PROFILES).map(([value, o]) => ({ value, label: o.label }))} value={p} onChange={setP} />
      </Controls>
      <Plot xmin={-4} xmax={4} ymin={-4} ymax={4} width={380} height={380} label="Lines in the direction (a, b), coloured by the value of f, which is constant on each line.">
        {(s) => (
          <g clipPath="url(#clip-380-380)">
            {lines.map(({ d, v }) => {
              // The points with bx − ay = d·len: a base point plus multiples of the direction (a, b).
              const x0 = (b / len) * d;
              const y0 = (-a / len) * d;
              const ux = (a / len) * 12;
              const uy = (b / len) * 12;
              return <line key={d} x1={s.x(x0 - ux)} y1={s.y(y0 - uy)} x2={s.x(x0 + ux)} y2={s.y(y0 + uy)} stroke={v >= 0 ? "var(--link)" : "var(--error)"} strokeOpacity={0.12 + 0.88 * Math.min(1, Math.abs(v))} strokeWidth={3} />;
            })}
            {still ? null : <line x1={s.x(0)} y1={s.y(0)} x2={s.x((a / len) * 1.5)} y2={s.y((b / len) * 1.5)} stroke="currentColor" strokeWidth={3} />}
            <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="currentColor" />
          </g>
        )}
      </Plot>
      <Readout>
        {still
          ? "With a = b = 0 the equation says 0 = 0, and every function is a solution."
          : `f(x, y) = g(${b}x − ${a < 0 ? `(${a})` : a}y). One colour is f > 0 and the other f < 0, and stronger colour means a larger value. Along the thick segment, in the direction (${a}, ${b}), the colour does not change: f is constant on each line ${b}x − ${a < 0 ? `(${a})` : a}y = c. Here f(1, 0) = g(${b}) and f(${1 + a}, ${b}) = g(${b}) too. ${b === 0 ? "The lines are horizontal, so values given along y = 0 do not determine f." : `Every line crosses y = 0 once, at x = c/${b < 0 ? `(${b})` : b}, so the values f(x, 0) determine f.`}`}
      </Readout>
    </Viz>
  );
}
