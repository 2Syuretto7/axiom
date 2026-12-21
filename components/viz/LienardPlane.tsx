"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

type Resistor = { label: string; f: (x: number) => number; df0: number; text: string; passive: boolean };

const RESISTORS: Record<string, Resistor> = {
  linear: { label: "linear", f: (x) => 0.5 * x, df0: 0.5, text: "f(x) = x/2 (Ohm's law)", passive: true },
  passive: { label: "passive cubic", f: (x) => x * x * x + x, df0: 1, text: "f(x) = x³ + x", passive: true },
  vanderpol: { label: "van der Pol", f: (x) => x * x * x - x, df0: -1, text: "f(x) = x³ − x", passive: false },
  piecewise: {
    label: "piecewise linear",
    f: (x) => (x > 1 ? 2 * x - 3 : x < -1 ? 2 * x + 3 : -x),
    df0: -1,
    text: "f(x) = −x for |x| ≤ 1, 2x ∓ 3 outside",
    passive: false,
  },
};

/** Hirsch, Smale and Devaney sections 12.1 and 12.2: the RLC circuit with resistor characteristic f gives the Liénard system x′ = y − f(x), y′ = −x, with x the inductor current and y the capacitor voltage. The x-nullcline is the characteristic y = f(x). A passive resistor (graph in the first and third quadrants) makes W = (x² + y²)/2 a strict Liapunov function; an active one near the origin pumps energy in. */
export function LienardPlane({ resistor = "vanderpol" }: Record<string, string>) {
  const [key, setKey] = useState(RESISTORS[resistor] ? resistor : "vanderpol");
  const [k, setK] = useState(6);
  const R = RESISTORS[key];
  const F = ([x, y]: Pt): Pt => [y - R.f(x), -x];
  const y0 = k / 2;
  const orbit = rk2(F, [0, y0], 0.01, 4000, 50);
  const others = [0.5, 1.5, 3.5].map((s) => rk2(F, [0, s], 0.01, 3000, 50));
  const end = orbit[orbit.length - 1];
  const W0 = (y0 * y0) / 2;
  const W1 = (end[0] * end[0] + end[1] * end[1]) / 2;
  const kind = R.df0 > 0 ? (R.df0 < 2 ? "a spiral sink" : "a sink") : "a spiral source";
  return (
    <Viz label="Liénard systems from a circuit">
      <Controls>
        <Choice label="resistor" options={Object.entries(RESISTORS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="start y on the y-axis" value={k} min={1} max={8} onChange={setK} format={(v) => fmt(v / 2, 1)} />
      </Controls>
      <Plot xmin={-3} xmax={3} ymin={-4} ymax={4} width={460} height={420} label={`Solutions of x′ = y − f(x), y′ = −x with ${R.text}; the characteristic y = f(x) is the x-nullcline.`}>
        {(s) => (
          <>
            <path d={curve(R.f, -3, 3, s, 300, 8)} fill="none" stroke="var(--error)" strokeWidth={2} />
            {others.map((o, i) => (
              <polyline key={i} points={pts(o, s)} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={1} />
            ))}
            <polyline points={pts(orbit, s)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <circle cx={s.x(0)} cy={s.y(y0)} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {R.text}. The origin has linearisation with trace −f′(0) = {fmt(-R.df0, 2)}, so it is {kind}. dW/dt = −x f(x){" "}
        {R.passive ? "is negative off the y-axis: the resistor is passive and every solution decays to the origin." : "is positive for small |x|: the resistor is active near the origin, which feeds energy into small oscillations."}{" "}
        Along the highlighted solution W = (x² + y²)/2 goes from {fmt(W0, 3)} to {fmt(W1, 3)} by t = 40.
      </Readout>
    </Viz>
  );
}
