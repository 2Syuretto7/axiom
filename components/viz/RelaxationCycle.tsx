"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { type Pt, pts } from "./ode";

const MUS = [0.5, 1, 2, 3, 5, 10, 20];
const Fc = (x: number) => (x * x * x) / 3 - x;

/** Strogatz section 7.5: the van der Pol equation x″ + μ(x² − 1)x′ + x = 0 in the Liénard plane, x′ = μ(y − F(x)), y′ = −x/μ with F(x) = x³/3 − x. For large μ the cycle crawls along the outer branches of the cubic and jumps across between them, and the period approaches μ(3 − 2 ln 2). */
export function RelaxationCycle({ mu = "10" }: Record<string, string>) {
  const start = Math.max(0, MUS.indexOf(Number(mu)));
  const [k, setK] = useState(start);
  const m = MUS[k];
  const h = 0.004;
  const T0 = m * (3 - 2 * Math.log(2)) + 7;
  const nTotal = Math.ceil((3 * T0) / h);
  let p: Pt = [2, Fc(2)];
  let t = 0;
  const ups: number[] = [];
  const cyc: Pt[] = [];
  const wave: Pt[] = [];
  for (let i = 0; i < nTotal; i++) {
    const G = ([x, y]: Pt): Pt => [m * (y - Fc(x)), -x / m];
    const k1 = G(p);
    const k2 = G([p[0] + (h / 2) * k1[0], p[1] + (h / 2) * k1[1]]);
    const k3 = G([p[0] + (h / 2) * k2[0], p[1] + (h / 2) * k2[1]]);
    const k4 = G([p[0] + h * k3[0], p[1] + h * k3[1]]);
    const q: Pt = [p[0] + (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), p[1] + (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
    if (p[0] < 0 && q[0] >= 0) ups.push(t + (h * -p[0]) / (q[0] - p[0]));
    p = q;
    t += h;
    if (t > T0 && i % 5 === 0) {
      cyc.push(p);
      wave.push([t - T0, p[0]]);
    }
  }
  const T = ups.length >= 2 ? ups[ups.length - 1] - ups[ups.length - 2] : NaN;
  const est = m * (3 - 2 * Math.log(2));
  const tmax = Math.min(2 * T0, wave.length ? wave[wave.length - 1][0] : 1);
  return (
    <Viz label="Relaxation oscillations">
      <Controls>
        <Stepper label="μ" value={k} min={0} max={MUS.length - 1} onChange={setK} format={(v) => fmt(MUS[v], 1)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Plot xmin={-2.6} xmax={2.6} ymin={-2.6} ymax={2.6} width={270} height={270} label="The limit cycle in the Liénard plane with the cubic nullcline y = x³/3 − x.">
          {(s) => (
            <>
              <path d={curve(Fc, -2.6, 2.6, s, 200)} fill="none" stroke="var(--error)" strokeWidth={1.5} />
              <polyline points={pts(cyc, s)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
            </>
          )}
        </Plot>
        <Plot xmin={0} xmax={tmax} ymin={-2.6} ymax={2.6} width={320} height={270} label="The waveform x(t) on the cycle.">
          {(s) => <polyline points={pts(wave.filter(([u]) => u <= tmax), s)} fill="none" stroke="var(--link)" strokeWidth={1.5} />}
        </Plot>
      </div>
      <Readout>
        μ = {fmt(m, 1)}. Measured period T ≈ {fmt(T, 3)}; the relaxation estimate μ(3 − 2 ln 2) = {fmt(est, 3)}, and with Cartwright’s correction 2αμ^(−1/3) (α ≈ 2.338) it is {fmt(est + 2 * 2.338 * Math.pow(m, -1 / 3), 3)}.{" "}
        {m >= 5
          ? "The solution crawls slowly down an outer branch of the cubic, then jumps almost horizontally across to the other branch: two time scales, O(μ) and O(1/μ)."
          : "For moderate μ the cycle is smooth and the estimate is poor; it is an asymptotic formula for large μ."}
      </Readout>
    </Viz>
  );
}
