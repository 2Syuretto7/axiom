"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { FEX, FKEYS, type FKey, partial, wrap } from "./fourierExamples";

/** Rudin 8.11: among all trigonometric polynomials of degree N, the Fourier partial sum s_N is the best mean-square approximation. Perturbing any coefficient raises the error by exactly the square of the perturbation times the norm of the basis function. */
export function FourierBestApprox() {
  const [key, setKey] = useState<FKey>("saw");
  const [N, setN] = useState(3);
  const [d10, setD10] = useState(0);
  const delta = d10 / 10;
  const e = FEX[key];
  const usesSin = e.b(1) !== 0;
  const s = (x: number) => partial(key, N, x);
  const t = (x: number) => s(x) + delta * (usesSin ? Math.sin(x) : Math.cos(x));
  const f = (x: number) => e.f(wrap(x));
  const M = 4000;
  let es = 0;
  let et = 0;
  for (let i = 0; i < M; i++) {
    const x = -Math.PI + ((i + 0.5) * 2 * Math.PI) / M;
    es += (f(x) - s(x)) ** 2;
    et += (f(x) - t(x)) ** 2;
  }
  es /= M;
  et /= M;
  const yr = key === "parab" ? [-1, 11] : key === "abs" ? [-0.5, 3.6] : key === "saw" ? [-4, 4] : [-1.6, 1.6];
  return (
    <Viz label="The partial sum is the best mean-square fit">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={FKEYS.map((k) => ({ value: k, label: FEX[k].name }))} />
        <Stepper label="degree N" value={N} min={1} max={25} onChange={setN} />
        <Stepper label={`change in the ${usesSin ? "sin x" : "cos x"} coefficient`} value={d10} min={-15} max={15} onChange={setD10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-Math.PI} xmax={Math.PI} ymin={yr[0]} ymax={yr[1]} width={480} height={280} label={`The ${e.name} on [−π, π], dashed; its Fourier partial sum of degree ${N}; and, in red, the same polynomial with one coefficient changed by ${fmt(delta, 1)}.`}>
        {(sc) => (
          <>
            <path d={curve(f, -Math.PI, Math.PI, sc, 600, 1e4, 0.5)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="5 4" />
            <path d={curve(s, -Math.PI, Math.PI, sc, 600)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            {delta !== 0 && <path d={curve(t, -Math.PI, Math.PI, sc, 600)} fill="none" stroke="var(--error)" strokeWidth={1.4} />}
          </>
        )}
      </Plot>
      <Readout>
        {`Mean-square error (1/2π)∫|f − p|²: partial sum ${fmt(es, 5)}; changed polynomial ${fmt(et, 5)}. The difference is ${fmt(et - es, 5)} = δ²/2 = ${fmt((delta * delta) / 2, 5)}, since (1/2π)∫ ${usesSin ? "sin" : "cos"}²x dx = 1/2.`}
      </Readout>
    </Viz>
  );
}
