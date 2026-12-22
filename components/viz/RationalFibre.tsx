"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const EX: { label: string; P: number[]; Q: number[]; note: string }[] = [
  { label: "x²", P: [0, 0, 1], Q: [1], note: "x ↦ −x exchanges the two points" },
  { label: "x + 1/x", P: [1, 0, 1], Q: [0, 1], note: "x ↦ 1/x exchanges the two points" },
  { label: "x³ − 3x", P: [0, -3, 0, 1], Q: [1], note: "no automorphism of k(x) permutes the three points" },
  { label: "(x³ − 3x − 1)/(x² + x)", P: [-1, -3, 0, 1], Q: [0, 1, 1], note: "x ↦ −1/(1 + x) turns the three points round" },
  { label: "(x² − x + 1)³/(x²(x − 1)²)", P: [1, -3, 6, -7, 6, -3, 1], Q: [0, 0, 1, -2, 1], note: "the six points are x, 1/x, 1 − x, 1/(1 − x), x/(x − 1), (x − 1)/x" },
];
/** The solutions of P(x) = t Q(x), by Weierstrass iteration. */
const solve = (P: number[], Q: number[], t: C): C[] => {
  const n = Math.max(P.length, Q.length) - 1;
  const c: C[] = Array.from({ length: n + 1 }, (_, i) => [(P[i] ?? 0) - t[0] * (Q[i] ?? 0), -t[1] * (Q[i] ?? 0)]);
  const [a, b] = c[n];
  const d = a * a + b * b;
  const m = c.map((z): C => mul(z, [a / d, -b / d]));
  let z: C[] = Array.from({ length: n }, (_, k) => [1.2 * Math.cos(2 * k + 0.5) + 0.3, 1.2 * Math.sin(2 * k + 0.5)]);
  for (let it = 0; it < 250; it++)
    z = z.map((x, i) => {
      const f = m.reduceRight<C>((s, k) => [mul(s, x)[0] + k[0], mul(s, x)[1] + k[1]], [0, 0]);
      const g = z.reduce<C>((s, w, j) => (j === i ? s : mul(s, [x[0] - w[0], x[1] - w[1]])), [1, 0]);
      const e = g[0] ** 2 + g[1] ** 2 || 1e-20;
      const q = mul(f, [g[0] / e, -g[1] / e]);
      return [x[0] - q[0], x[1] - q[1]];
    });
  return z;
};
const show = ([a, b]: C) => (Math.abs(b) < 5e-3 ? fmt(a, 2) : `${fmt(a, 2)} ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b), 2)}i`);

/** The points x with P(x)/Q(x) = t: their number is the degree of k(x) over k(t). */
export function RationalFibre() {
  const [i, setI] = useState("4");
  const [re, setRe] = useState(8);
  const [im, setIm] = useState(2);
  const e = EX[Number(i)];
  const z = solve(e.P, e.Q, [re, im]);
  const distinct = z.filter((a, k) => z.findIndex((b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.03) === k);
  return (
    <Viz label="solutions of t(x) = t">
      <Controls>
        <Choice label="t(x)" value={i} options={EX.map((x, k) => ({ value: String(k), label: x.label }))} onChange={setI} />
        <Stepper label="real part of t" value={re} min={-10} max={15} step={0.25} onChange={setRe} format={(v) => fmt(v, 2)} />
        <Stepper label="imaginary part" value={im} min={-6} max={6} step={0.5} onChange={setIm} format={(v) => fmt(v, 1)} />
      </Controls>
      <Plot xmin={-4} xmax={4} ymin={-2.8} ymax={2.8} width={480} height={336} label="solutions in the complex plane">
        {(s) =>
          z.map((c, k) => (
            <circle key={k} cx={s.x(c[0]).toFixed(1)} cy={s.y(c[1]).toFixed(1)} r={6} fill="var(--link)" fillOpacity={0.75} stroke="currentColor" />
          ))
        }
      </Plot>
      <Readout>
        t = {show([re, im])}: {z.length} solutions{distinct.length < z.length ? `, but only ${distinct.length} different ones: here some coincide` : ""}. x = {distinct.map(show).join(", ")}. Degree {z.length}; {e.note}.
      </Readout>
    </Viz>
  );
}
