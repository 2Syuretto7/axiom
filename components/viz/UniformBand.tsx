"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "power09" | "power1" | "bump" | "fourier";

const fourier = (x: number, n: number) => {
  let s = 0;
  for (let k = 1; k <= n; k++) s += Math.sin(k * x) / (k * k);
  return s;
};

const EX: Record<Key, { name: string; xmin: number; xmax: number; ymin: number; ymax: number; fn: (x: number, n: number) => number; f: (x: number) => number; verdict: string }> = {
  power09: { name: "xⁿ on [0, 0.9]", xmin: 0, xmax: 0.9, ymin: -0.3, ymax: 1.1, fn: (x, n) => Math.pow(x, n), f: () => 0, verdict: "Uniform: sup |xⁿ| = 0.9ⁿ → 0." },
  power1: { name: "xⁿ on [0, 1)", xmin: 0, xmax: 0.999, ymin: -0.3, ymax: 1.1, fn: (x, n) => Math.pow(x, n), f: () => 0, verdict: "Not uniform: sup over [0, 1) of xⁿ is 1 for every n, so the graph always leaves the band near x = 1." },
  bump: { name: "nx/(1 + n²x²) on [0, 2]", xmin: 0, xmax: 2, ymin: -0.3, ymax: 0.7, fn: (x, n) => (n * x) / (1 + n * n * x * x), f: () => 0, verdict: "Not uniform: the bump of height ½ at x = 1/n never shrinks; it only moves." },
  fourier: { name: "Σₖ₌₁ⁿ sin(kx)/k² on [0, 2π]", xmin: 0, xmax: 2 * Math.PI, ymin: -1.3, ymax: 1.3, fn: fourier, f: (x) => fourier(x, 400), verdict: "Uniform by the M-test with Mₖ = 1/k²: the gap is at most the sum of 1/k² over k > n, which is less than 1/n." },
};

/** Rudin 7.7 to 7.10, Apostol 9.1 to 9.6 and Pugh section 4.1: fₙ → f uniformly when, for every ε, the whole graph of fₙ eventually lies in the band of half-width ε around the graph of f. */
export function UniformBand() {
  const [key, setKey] = useState<Key>("power09");
  const [n, setN] = useState(5);
  const [e10, setE10] = useState(2);
  const eps = e10 / 10;
  const ex = EX[key];
  const N = 500;
  const xs = Array.from({ length: N + 1 }, (_, i) => ex.xmin + ((ex.xmax - ex.xmin) * i) / N);
  const fv = xs.map(ex.f);
  const gv = xs.map((x) => ex.fn(x, n));
  let sup = 0;
  gv.forEach((g, i) => (sup = Math.max(sup, Math.abs(g - fv[i]))));
  const inside = sup < eps;
  return (
    <Viz label="Uniform convergence: staying inside the ε-band">
      <Controls>
        <Choice label="Sequence" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="n" value={n} min={1} max={80} onChange={setN} />
        <Stepper label="ε" value={e10} min={1} max={5} onChange={setE10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={ex.xmin} xmax={ex.xmax} ymin={ex.ymin} ymax={ex.ymax} width={480} height={300} label={`${ex.name} for n = ${n}, with the band of half-width ${fmt(eps, 1)} around the limit.`}>
        {(s) => {
          const upper = xs.map((x, i) => `${s.x(x)},${s.y(fv[i] + eps)}`);
          const lower = xs.map((x, i) => `${s.x(x)},${s.y(fv[i] - eps)}`).reverse();
          return (
            <>
              <polygon points={[...upper, ...lower].join(" ")} fill="var(--success)" opacity={0.15} />
              <polyline points={xs.map((x, i) => `${s.x(x)},${s.y(fv[i])}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={1.2} strokeDasharray="5 4" />
              <polyline points={xs.map((x, i) => `${s.x(x)},${s.y(gv[i])}`).join(" ")} fill="none" stroke={inside ? "var(--link)" : "var(--error)"} strokeWidth={1.8} />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`sup |fₙ − f| ≈ ${fmt(sup, 4)} on the plotted range, so the graph of fₙ is ${inside ? "inside" : "not inside"} the ε-band. ${ex.verdict}`}
      </Readout>
    </Viz>
  );
}
