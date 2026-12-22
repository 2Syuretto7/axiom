"use client";

import { useState } from "react";
import { c } from "./complex";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";
import { recipGamma } from "./special";

/** Partial products for 1/Γ with and without convergence factors. */
export function GammaProduct() {
  const [n, setN] = useState(4);
  const [k, setK] = useState<"weier" | "bare" | "gauss">("weier");
  const G = 0.5772156649;
  const h = Array.from({ length: n }, (_, j) => 1 / (j + 1)).reduce((a, b) => a + b, 0);
  const P = (x: number) => {
    let p = x;
    for (let j = 1; j <= n; j++) p *= 1 + x / j;
    return k === "bare" ? p : p * Math.exp(k === "weier" ? x * (G - h) : -x * Math.log(n));
  };
  return (
    <Viz label="a product for 1/Γ">
      <Controls>
        <Choice label="factors" options={[{ value: "weier", label: "Weierstrass" }, { value: "gauss", label: "Gauss" }, { value: "bare", label: "bare" }]} value={k} onChange={setK} />
        <Stepper label="n" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={-4.5} xmax={4.5} ymin={-3} ymax={3} width={560} height={340} label="1 over gamma and a partial product">
        {(s) => (
          <>
            <path d={curve((x) => recipGamma(c(x)).x, -4.5, 4.5, s, 500)} fill="none" stroke="currentColor" strokeWidth={1.8} opacity={0.5} />
            <path d={curve(P, -4.5, 4.5, s, 500)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            {[0, -1, -2, -3, -4].map((m) => <circle key={m} cx={s.x(m)} cy={s.y(0)} r={3.5} fill="var(--error)" />)}
          </>
        )}
      </Plot>
      <Readout>
        Grey: 1/Γ(x). Blue: x(1 + x)(1 + x/2)…(1 + x/{n}){k === "weier" ? " with the factors exp(−x/k) and exp(γx)" : k === "gauss" ? ` divided by ${n}ˣ` : ""}. At x = ½: {fmt(P(0.5), 4)}, while 1/√π = 0.5642. {k === "bare" ? `Without convergence factors it runs away, about like nˣ: here √${n} = ${fmt(Math.sqrt(n), 2)}.` : `At x = 1: ${fmt(P(1), 4)}, which tends to 1. The number 1 + ½ + … + 1/n − log n is now ${fmt(h - Math.log(n), 4)}; its limit is γ = 0.5772.`}
      </Readout>
    </Viz>
  );
}
