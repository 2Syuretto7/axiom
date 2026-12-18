"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const NS = [1, 2, 3, 5, 10, 20, 50, 100, 500, 1000];

/** The integrals of sin^n over [0, π/2] obey I_n = ((n − 1)/n) I_{n−2}; squeezing I_{2n+1} ≤ I_{2n} ≤ I_{2n−1} gives Wallis's product for π/2. */
export function WallisProduct() {
  const [i, setI] = useState(2);
  const n = NS[i];
  // I_{2n} = (π/2) Π (2k − 1)/(2k) and I_{2n+1} = Π (2k)/(2k + 1).
  let even = Math.PI / 2;
  let odd = 1;
  let w = 1;
  for (let k = 1; k <= n; k++) {
    even *= (2 * k - 1) / (2 * k);
    odd *= (2 * k) / (2 * k + 1);
    w *= ((2 * k) * (2 * k)) / ((2 * k - 1) * (2 * k + 1));
  }
  return (
    <Viz label="Wallis's product from the integrals of sinⁿ">
      <Controls>
        <Stepper label="n" value={i} min={0} max={NS.length - 1} onChange={setI} format={(j) => String(NS[j])} />
      </Controls>
      <Plot xmin={-0.1} xmax={1.7} ymin={-0.08} ymax={1.12} width={460} height={240} label={`The graphs of sin to the powers ${2 * n} and ${2 * n + 1} on [0, π/2]; the odd power lies just below the even one.`}>
        {(s) => (
          <>
            <path d={curve((x) => Math.pow(Math.sin(x), 2 * n), 0, Math.PI / 2, s, 300)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve((x) => Math.pow(Math.sin(x), 2 * n + 1), 0, Math.PI / 2, s, 300)} fill="none" stroke="var(--success)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        I_{2 * n} = {fmt(even, 6)} · I_{2 * n + 1} = {fmt(odd, 6)} · ratio = {fmt(even / odd, 6)} · ≤ 1 + 1/{2 * n} = {fmt(1 + 1 / (2 * n), 6)}
      </p>
      <p className="mono-line">
        Wallis product to {n} factors = {fmt(w, 8)} · π/2 = {fmt(Math.PI / 2, 8)}
      </p>
      <Readout>
        {`Since 0 ≤ sin ≤ 1 on [0, π/2], higher powers are smaller, so I_${2 * n + 1} ≤ I_${2 * n} ≤ I_${2 * n - 1}, and the recursion turns this into 1 ≤ I_${2 * n}/I_${2 * n + 1} ≤ 1 + 1/${2 * n}. The ratio is exactly (π/2) divided by the product, so the product creeps up to π/2, slowly: the error is about π/(8n).`}
      </Readout>
    </Viz>
  );
}
