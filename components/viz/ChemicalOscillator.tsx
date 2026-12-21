"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts, rk2 } from "./ode";

const A = 10;

/** Strogatz section 8.3: the Lengyel–Epstein model of the chlorine dioxide–iodine–malonic acid reaction, x′ = a − x − 4xy/(1 + x²), y′ = bx(1 − y/(1 + x²)), here with a = 10. The fixed point (a/5, 1 + a²/25) has trace (3x*² − 5 − bx*)/(1 + x*²), which changes sign at b_c = 3a/5 − 25/a = 3.5, a supercritical Hopf bifurcation. */
export function ChemicalOscillator() {
  const [k, setK] = useState(8);
  const b = k / 4;
  const xs = A / 5;
  const ys = 1 + xs * xs;
  const F = ([x, y]: Pt): Pt => [A - x - (4 * x * y) / (1 + x * x), b * x * (1 - y / (1 + x * x))];
  const h = 0.004;
  const orbit = rk2(F, [xs + 0.2, ys], h, 25000, 100);
  const tail = orbit.slice(15000);
  const ups: number[] = [];
  for (let i = 15001; i < orbit.length; i++) if (orbit[i - 1][0] < xs && orbit[i][0] >= xs) ups.push(i * h);
  const T = ups.length >= 2 ? ups[ups.length - 1] - ups[ups.length - 2] : NaN;
  const amp = tail.length ? Math.max(...tail.map(([x]) => x)) - Math.min(...tail.map(([x]) => x)) : 0;
  const tau = (3 * xs * xs - 5 - b * xs) / (1 + xs * xs);
  const bc = (3 * A) / 5 - 25 / A;
  const det = (5 * b * xs) / (1 + xs * xs);
  const Tpred = 2 * Math.PI * Math.sqrt((A * A + 25) / (15 * A * A - 625));
  return (
    <Viz label="An oscillating chemical reaction">
      <Controls>
        <Stepper label="b" value={k} min={4} max={24} onChange={setK} format={(v) => fmt(v / 4, 2)} />
      </Controls>
      <Plot xmin={0} xmax={5} ymin={0} ymax={10} width={420} height={360} label={`Nullclines and a solution of the Lengyel–Epstein model with a = 10 and b = ${fmt(b, 2)}.`}>
        {(s) => (
          <>
            <path d={curve((x) => ((A - x) * (1 + x * x)) / (4 * x), 0.3, 5, s, 200, 12)} fill="none" stroke="var(--error)" strokeWidth={1.5} />
            <path d={curve((x) => 1 + x * x, 0, 3.1, s, 200, 12)} fill="none" stroke="var(--success)" strokeWidth={1.5} />
            <polyline points={pts(orbit.filter((_, i) => i % 4 === 0), s)} fill="none" stroke="var(--link)" strokeWidth={1.1} />
            <circle cx={s.x(xs)} cy={s.y(ys)} r={4} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        b = {fmt(b, 2)}. At the fixed point (2, 5) the trace is {fmt(tau, 3)} and the determinant {fmt(det, 3)}, so it is {tau < 0 ? "a stable spiral" : tau > 0 ? "an unstable spiral" : "on the Hopf boundary"} (b_c = {fmt(bc, 2)}).{" "}
        {amp > 0.05 && Number.isFinite(T)
          ? `The solution settles onto a limit cycle with period about ${fmt(T, 3)}; at the bifurcation the predicted period is 2π/√Δ = ${fmt(Tpred, 3)}.`
          : "The solution spirals into the fixed point: the reaction settles to a steady state."}
      </Readout>
    </Viz>
  );
}
