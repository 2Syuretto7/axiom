"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { logGamma } from "./gammaFn";

/** Rudin 8.22: Γ(x + 1) = xˣ e⁻ˣ √(2x) ∫ ψₓ(s) ds with ψₓ(s) = (1 + s√(2/x))ˣ e^(−s√(2x)), which tends to e^(−s²). */
export function StirlingIntegrand() {
  const [x, setX] = useState(4);
  const r = Math.sqrt(2 / x);
  const psi = (s: number) => (1 + s * r > 0 ? Math.exp(x * Math.log(1 + s * r) - s * Math.sqrt(2 * x)) : 0);
  const gauss = (s: number) => Math.exp(-s * s);
  const ratio = Math.exp(logGamma(x + 1) - (x * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI * x)));
  let I = 0;
  const M = 4000;
  for (let i = 0; i < M; i++) {
    const s = -Math.sqrt(x / 2) + ((i + 0.5) * (8 + Math.sqrt(x / 2))) / M;
    I += psi(s);
  }
  I *= (8 + Math.sqrt(x / 2)) / M;
  return (
    <Viz label="Why Stirling's formula holds">
      <Controls>
        <Stepper label="x" value={x} min={1} max={200} onChange={setX} />
      </Controls>
      <Plot xmin={-3} xmax={4} ymin={0} ymax={1.1} width={480} height={260} label={`The integrand ψₓ(s) for x = ${x}, solid, and its limit e^(−s²), dashed.`}>
        {(s) => (
          <>
            <path d={curve(gauss, -3, 4, s, 400)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <path d={curve(psi, -3, 4, s, 400)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`∫ψₓ = ${fmt(I, 5)}, against √π = ${fmt(Math.sqrt(Math.PI), 5)}. Γ(x + 1) / ((x/e)ˣ √(2πx)) = ${fmt(ratio, 6)}, which tends to 1 like 1 + 1/(12x) = ${fmt(1 + 1 / (12 * x), 6)}.`}
      </Readout>
    </Viz>
  );
}
