"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const simpson = (g: (t: number) => number, a: number, b: number, n = 400) => {
  const h = (b - a) / n;
  let s = g(a) + g(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * g(a + i * h);
  return (s * h) / 3;
};

/** Munkres section 19 (the primitive case of the change of variables theorem): h(x, t) = (k(x, t), t) preserves t, and on each slice x ↦ k(x, t) is a one-variable change of variables, so ∫ f(y, t) dy = ∫ f(k(x, t), t) |∂k/∂x| dx slice by slice; Fubini then integrates over t. */
export function SliceSubstitution() {
  const [t10, setT] = useState(5);
  const [b10, setB] = useState(6);
  const t = t10 / 10;
  const b = b10 / 10;
  const k = (x: number) => x + b * t * Math.sin(x);
  const kx = (x: number) => 1 + b * t * Math.cos(x);
  const f = (y: number) => Math.exp(-((y - 0.5 - t) ** 2) * 2);
  const pulled = (x: number) => f(k(x)) * Math.abs(kx(x));
  const left = simpson(f, k(-3), k(3));
  const right = simpson(pulled, -3, 3);
  return (
    <Viz label="The change of variables theorem one slice at a time">
      <Controls>
        <Stepper label="slice t" value={t10} min={0} max={10} onChange={setT} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="bend b" value={b10} min={0} max={9} onChange={setB} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-3.2} xmax={3.2} ymin={0} ymax={2} width={360} height={170} label={`The function y ↦ f(y, ${fmt(t, 1)}) on the slice of B, with the area under it shaded.`}>
        {(s) => (
          <>
            <path d={`${curve(f, k(-3), k(3), s)}L${s.x(k(3))},${s.y(0)}L${s.x(k(-3))},${s.y(0)}Z`} fill="var(--link)" opacity={0.25} />
            <path d={curve(f, k(-3), k(3), s)} fill="none" stroke="var(--link)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Plot xmin={-3.2} xmax={3.2} ymin={0} ymax={2} width={360} height={170} label={`The pulled back function x ↦ f(k(x, t), t) |∂k/∂x| on the slice of A, with the area under it shaded.`}>
        {(s) => (
          <>
            <path d={`${curve(pulled, -3, 3, s)}L${s.x(3)},${s.y(0)}L${s.x(-3)},${s.y(0)}Z`} fill="var(--success)" opacity={0.25} />
            <path d={curve(pulled, -3, 3, s)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <path d={curve(kx, -3, 3, s)} fill="none" stroke="currentColor" strokeDasharray="4 4" opacity={0.6} />
          </>
        )}
      </Plot>
      <Readout>{`h(x, t) = (x + b t sin x, t) with b = ${fmt(b, 1)}. On the slice t = ${fmt(t, 1)}: ∫ f(y, t) dy = ${fmt(left, 5)} and ∫ f(k(x, t), t) |∂k/∂x| dx = ${fmt(right, 5)}. The dashed curve is ∂k/∂x = 1 + b t cos x = det Dh, which stretches the pulled back function where k compresses and shrinks it where k stretches. Since the slices agree for every t, Fubini's theorem gives the two-variable formula.`}</Readout>
    </Viz>
  );
}
