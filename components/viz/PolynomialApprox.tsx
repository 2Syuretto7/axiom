"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type FKey = "kink" | "wave" | "ramp";
type Method = "landau" | "bernstein";

const FS: Record<FKey, { name: string; f: (x: number) => number }> = {
  kink: { name: "|x − ½|", f: (x) => Math.abs(x - 0.5) },
  wave: { name: "x sin(1/(x + 0.1))", f: (x) => x * Math.sin(1 / (x + 0.1)) },
  ramp: { name: "a ramp: 0, then rising on [0.4, 0.6], then 1", f: (x) => Math.min(1, Math.max(0, (x - 0.4) / 0.2)) },
};

const binomRow = (n: number) => {
  const row = [1];
  for (let k = 1; k <= n; k++) row.push((row[k - 1] * (n - k + 1)) / k);
  return row;
};

/** Rudin 7.26 (Weierstrass's theorem by convolution with the Landau kernel cₙ(1 − t²)ⁿ) and Bernstein's polynomials Σ f(k/n) C(n, k) xᵏ(1 − x)ⁿ⁻ᵏ: two ways to approximate a continuous function on [0, 1] uniformly by polynomials. */
export function PolynomialApprox() {
  const [fk, setFk] = useState<FKey>("kink");
  const [method, setMethod] = useState<Method>("landau");
  const [n, setN] = useState(10);
  const f = FS[fk].f;
  const xs = useMemo(() => Array.from({ length: 201 }, (_, i) => i / 200), []);
  const approx = useMemo(() => {
    if (method === "bernstein") {
      const row = binomRow(n);
      return xs.map((x) => {
        let s = 0;
        for (let k = 0; k <= n; k++) s += f(k / n) * row[k] * Math.pow(x, k) * Math.pow(1 - x, n - k);
        return s;
      });
    }
    const a = f(0);
    const b = f(1);
    const g = (x: number) => (x < 0 || x > 1 ? 0 : f(x) - a - (b - a) * x);
    const M = 2000;
    const h = 2 / M;
    let c = 0;
    for (let i = 0; i < M; i++) {
      const t = -1 + (i + 0.5) * h;
      c += Math.pow(1 - t * t, n) * h;
    }
    return xs.map((x) => {
      let s = 0;
      for (let i = 0; i < M; i++) {
        const t = -1 + (i + 0.5) * h;
        s += g(x + t) * Math.pow(1 - t * t, n) * h;
      }
      return s / c + a + (b - a) * x;
    });
  }, [method, n, xs, f]);
  let err = 0;
  xs.forEach((x, i) => (err = Math.max(err, Math.abs(approx[i] - f(x)))));
  return (
    <Viz label="Approximating a continuous function by polynomials">
      <Controls>
        <Choice label="Function" value={fk} onChange={setFk} options={(Object.keys(FS) as FKey[]).map((k) => ({ value: k, label: FS[k].name }))} />
        <Choice label="Method" value={method} onChange={setMethod} options={[{ value: "landau", label: "Landau kernel (Rudin 7.26)" }, { value: "bernstein", label: "Bernstein polynomial" }]} />
        <Stepper label="n" value={n} min={1} max={120} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={-0.6} ymax={1.2} width={480} height={300} label={`${FS[fk].name} on [0, 1] and its ${method === "landau" ? "Landau" : "Bernstein"} approximation, a polynomial of degree ${method === "landau" ? 2 * n : n}.`}>
        {(s) => (
          <>
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(f(x))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={2} />
            <polyline points={xs.map((x, i) => `${s.x(x)},${s.y(approx[i])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Plot>
      <Readout>
        {`Polynomial of degree ${method === "landau" ? 2 * n : n}. Largest error on [0, 1]: ${fmt(err, 4)}. Both methods converge uniformly for every continuous f, but slowly: near the kink of |x − ½| the error shrinks only like 1/√n.`}
      </Readout>
    </Viz>
  );
}
