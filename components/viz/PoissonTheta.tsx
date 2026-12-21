"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Poisson summation for the Gaussian: Σ e^{−π(x+n)²t} = t^{−1/2} Σ e^{−πk²/t} e^{2πikx}. At x = 0 this is the theta identity θ(t) = t^{−1/2} θ(1/t). */
export function PoissonTheta() {
  const [t100, setT100] = useState(20);
  const [K, setK] = useState(1);
  const t = t100 / 100;
  const periodised = (x: number) => {
    let s = 0;
    for (let n = -30; n <= 30; n++) s += Math.exp(-Math.PI * (x + n) * (x + n) * t);
    return s;
  };
  const fourier = (x: number) => {
    let s = 1;
    for (let k = 1; k <= K; k++) s += 2 * Math.exp((-Math.PI * k * k) / t) * Math.cos(2 * Math.PI * k * x);
    return s / Math.sqrt(t);
  };
  const lhs = periodised(0);
  const rhs = fourier(0);
  const ymax = Math.max(periodised(0), 1) * 1.2;
  return (
    <Viz label="Poisson summation and the theta function">
      <Controls>
        <Stepper label="t" value={t100} min={2} max={300} step={2} onChange={setT100} format={(v) => fmt(v / 100, 2)} />
        <Stepper label="Fourier terms K" value={K} min={0} max={6} onChange={setK} />
      </Controls>
      <Plot xmin={-1} xmax={1} ymin={0} ymax={ymax} width={480} height={260} label={`The periodised Gaussian Σ e^(−π(x+n)²t), dashed, and its Fourier series truncated at |k| ≤ ${K}, for t = ${fmt(t, 2)}.`}>
        {(s) => (
          <>
            <path d={curve(periodised, -1, 1, s, 400)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <path d={curve(fourier, -1, 1, s, 400)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`θ(t) = Σ e^(−πn²t) = ${fmt(lhs, 8)}. t^(−1/2) Σ_{|k| ≤ ${K}} e^(−πk²/t) = ${fmt(rhs, 8)}. For small t the left sum needs many terms, while the right side is almost exact with K = 1: Poisson summation trades a slowly converging sum for a fast one.`}
      </Readout>
    </Viz>
  );
}
