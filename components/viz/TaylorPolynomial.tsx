"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const fact = (k: number) => { let p = 1; for (let i = 2; i <= k; i++) p *= i; return p; };
const binomHalf = (k: number) => { let c = 1; for (let i = 0; i < k; i++) c *= (0.5 - i) / (i + 1); return c; };

type F = {
  name: string;
  f: (x: number) => number;
  a: number;
  coef: (k: number) => number;
  bound?: (n: number, x: number) => number;
  xr: [number, number];
  yr: [number, number];
  xs: number[];
  note: string;
};
const FUNS: Record<string, F> = {
  exp: { name: "eˣ about 0", f: Math.exp, a: 0, coef: (k) => 1 / fact(k), bound: (n, x) => (Math.exp(Math.max(x, 0)) * Math.pow(Math.abs(x), n + 1)) / fact(n + 1), xr: [-4, 4], yr: [-2, 20], xs: [-3, -1, 0.5, 1, 2, 3], note: "Every derivative is eˣ, at most e^max(x,0) between 0 and x, so the remainder bound eˣ|x|ⁿ⁺¹/(n + 1)! tends to 0 for every x: the series converges to eˣ everywhere." },
  sin: { name: "sin x about 0", f: Math.sin, a: 0, coef: (k) => (k % 2 ? (((k - 1) / 2) % 2 ? -1 : 1) / fact(k) : 0), bound: (n, x) => Math.pow(Math.abs(x), n + 1) / fact(n + 1), xr: [-10, 10], yr: [-2.5, 2.5], xs: [0.5, 1, Math.PI / 2, Math.PI, 2 * Math.PI, 9], note: "Every derivative is ±sin or ±cos, bounded by 1, so |Rₙ(x)| ≤ |x|ⁿ⁺¹/(n + 1)! → 0. Far from 0 you need a high degree before the factorial wins." },
  cos: { name: "cos x about 0", f: Math.cos, a: 0, coef: (k) => (k % 2 ? 0 : ((k / 2) % 2 ? -1 : 1) / fact(k)), bound: (n, x) => Math.pow(Math.abs(x), n + 1) / fact(n + 1), xr: [-10, 10], yr: [-2.5, 2.5], xs: [0.5, 1, Math.PI / 2, Math.PI, 2 * Math.PI, 9], note: "The same bound as for sine. Only even powers appear, so p₂ₖ = p₂ₖ₊₁." },
  log: { name: "ln x about 1", f: Math.log, a: 1, coef: (k) => (k === 0 ? 0 : (k % 2 ? 1 : -1) / k), xr: [0.01, 3], yr: [-4, 2], xs: [0.25, 0.5, 1.5, 1.9, 2, 2.5], note: "The series converges only for 0 < x ≤ 2 (radius 1, the distance to the singularity at 0). Beyond x = 2 the polynomials swing away however high the degree." },
  sqrt: { name: "√x about 4", f: Math.sqrt, a: 4, coef: (k) => 2 * binomHalf(k) * Math.pow(0.25, k), xr: [0, 10], yr: [-1, 4], xs: [1, 3, 5, 6, 7, 9], note: "A binomial series in disguise: √x = 2√(1 + (x − 4)/4). It converges for |x − 4| ≤ 4, on [0, 8]." },
  flat: { name: "e^(−1/x²) about 0", f: (x) => (x === 0 ? 0 : Math.exp(-1 / (x * x))), a: 0, coef: () => 0, xr: [-3, 3], yr: [-0.2, 1], xs: [0.2, 0.5, 1, 2], note: "Every derivative at 0 is 0, so every Taylor polynomial is the zero function. The series converges everywhere, to 0, which is not the function: a smooth function need not equal its Taylor series." },
};

/** Taylor polynomials of a function about a point, with the actual error and, where available, the Lagrange remainder bound. */
export function TaylorPolynomial() {
  const [key, setKey] = useState("exp");
  const [n, setN] = useState(3);
  const [xi, setXi] = useState(3);
  const F = FUNS[key];
  const p = (x: number) => { let s = 0; for (let k = 0; k <= n; k++) s += F.coef(k) * Math.pow(x - F.a, k); return s; };
  const x0 = F.xs[Math.min(xi, F.xs.length - 1)];
  const err = Math.abs(F.f(x0) - p(x0));
  const bound = F.bound ? F.bound(n, x0) : null;
  return (
    <Viz label="Taylor polynomials">
      <Controls>
        <Choice label="Function" value={key} onChange={(k) => { setKey(k); setXi(0); }} options={Object.keys(FUNS).map((k) => ({ value: k, label: FUNS[k].name }))} />
        <Stepper label="degree n" value={n} min={0} max={30} onChange={setN} />
        <Stepper label="x" value={Math.min(xi, F.xs.length - 1)} min={0} max={F.xs.length - 1} onChange={setXi} format={(i) => fmt(F.xs[i], 3)} />
      </Controls>
      <p className="mono-line">
        p_{n}({fmt(x0, 3)}) = {fmt(p(x0), 6)} · f = {fmt(F.f(x0), 6)} · <span className="hot">error {err.toExponential(2)}{bound !== null ? ` ≤ bound ${bound.toExponential(2)}` : ""}</span>
      </p>
      <Plot xmin={F.xr[0]} xmax={F.xr[1]} ymin={F.yr[0]} ymax={F.yr[1]} width={520} height={280} label={`The Taylor polynomial of degree ${n} of ${F.name} (blue) and the function (red).`}>
        {(s) => (
          <>
            <path d={curve(F.f, F.xr[0], F.xr[1], s, 400, 1e3)} fill="none" stroke="var(--error)" strokeWidth={2} />
            <path d={curve(p, F.xr[0], F.xr[1], s, 400, 1e3)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(F.a)} cy={s.y(F.f(F.a))} r={3.5} fill="var(--success)" />
            {x0 >= F.xr[0] && x0 <= F.xr[1] ? <line x1={s.x(x0)} x2={s.x(x0)} y1={s.y(F.yr[0])} y2={s.y(F.yr[1])} stroke="var(--link)" strokeDasharray="3 4" strokeWidth={1} /> : null}
          </>
        )}
      </Plot>
      <Readout>{`The Taylor polynomial pₙ matches f and its first n derivatives at the green point. ${F.note}`}</Readout>
    </Viz>
  );
}
