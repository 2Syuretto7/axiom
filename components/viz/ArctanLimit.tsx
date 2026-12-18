"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

function simpson(f: (t: number) => number, a: number, b: number, n = 2000): number {
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
const g = (t: number) => 1 / (1 + t * t);
const XS = [0.5, 1, 2, 5, 10, 50, 100, 1000, 10000];

/** arctan x = ∫₀ˣ dt/(1 + t²) is bounded, and π can be defined as twice its limit at infinity. */
export function ArctanLimit() {
  const [i, setI] = useState(1);
  const x = XS[i];
  // Split the integral so Simpson's rule stays accurate on long intervals.
  const a = x <= 10 ? simpson(g, 0, x) : simpson(g, 0, 10) + simpson(g, 10, x, 20000);
  const gap = Math.PI - 2 * a;
  return (
    <Viz label="π from the arctangent integral">
      <Controls>
        <Stepper label="x" value={i} min={0} max={XS.length - 1} onChange={setI} format={(j) => String(XS[j])} />
      </Controls>
      <Plot xmin={-0.3} xmax={10.3} ymin={-0.1} ymax={1.15} width={460} height={240} label={`The graph of 1/(1 + t²) on [0, 10], with the area from 0 to ${Math.min(x, 10)} shaded.`}>
        {(s) => (
          <>
            <path d={`M ${s.x(0)} ${s.y(0)} ${Array.from({ length: 201 }, (_, j) => (Math.min(x, 10) * j) / 200).map((t) => `L ${s.x(t)} ${s.y(g(t))}`).join(" ")} L ${s.x(Math.min(x, 10))} ${s.y(0)} Z`} fill="var(--success)" opacity={0.3} />
            <path d={curve(g, 0, 10, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        2∫₀ˣ dt/(1 + t²) = {fmt(2 * a, 8)} · π − that = {gap.toExponential(3)} · bound 2/x = {fmt(2 / x, 6)}
      </p>
      <Readout>
        {x === 1
          ? "At x = 1 the area is exactly π/4, since tan(π/4) = 1: so π = 4∫₀¹ dt/(1 + t²)."
          : "The tail beyond x is less than ∫ₓ^∞ dt/t² = 1/x, so twice the area is within 2/x of its limit. That limit exists because the area increases and is bounded, and it is π: arctan rises to π/2."}
      </Readout>
    </Viz>
  );
}
