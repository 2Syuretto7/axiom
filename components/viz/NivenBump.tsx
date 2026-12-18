"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "a" | "b" | "c";
const GUESS: Record<Key, { a: number; b: number }> = {
  a: { a: 69, b: 7 },
  b: { a: 227, b: 23 },
  c: { a: 10, b: 1 },
};
const NS = [1, 2, 5, 10, 20, 30, 50, 100, 150, 200, 300, 400, 500, 600, 700, 800];
function logFact(n: number): number {
  let r = 0;
  for (let i = 2; i <= n; i++) r += Math.log(i);
  return r;
}
const show = (v: number) => (v !== 0 && (v < 1e-3 || v > 1e6) ? v.toExponential(4) : fmt(v, 6));

/** Niven's proof: if π² = a/b, then π∫₀¹ aⁿ fₙ(x) sin πx dx would be an integer strictly between 0 and 1. */
export function NivenBump() {
  const [key, setKey] = useState<Key>("a");
  const [ni, setNi] = useState(3);
  const n = NS[ni];
  const { a, b } = GUESS[key];
  const lf = logFact(n);
  // Work with logarithms: aⁿ/n! overflows long before the proof is finished.
  const h = (x: number) => (x <= 0 || x >= 1 ? 0 : Math.PI * Math.exp(n * Math.log(a * x * (1 - x)) - lf) * Math.sin(Math.PI * x));
  const N = 2000;
  let I = h(0) + h(1);
  for (let i = 1; i < N; i++) I += (i % 2 ? 4 : 2) * h(i / N);
  I = I / (3 * N);
  const bound = Math.PI * Math.exp(n * Math.log(a) - lf);
  const peak = h(0.5);
  // The plot is scaled to height 1: the grid of Plot cannot cope with heights like 10¹².
  return (
    <Viz label="why π² cannot be a fraction">
      <Controls>
        <Choice label="Suppose π² = a/b with" value={key} onChange={setKey} options={(Object.keys(GUESS) as Key[]).map((k) => ({ value: k, label: `a/b = ${GUESS[k].a}/${GUESS[k].b}` }))} />
      </Controls>
      <Controls>
        <Stepper label="n" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(j) => String(NS[j])} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.05} ymin={-0.05} ymax={1.15} width={460} height={240} label={`The integrand π aⁿ fₙ(x) sin(πx) on [0, 1] for n = ${n}, scaled so that its largest value, ${show(peak)}, has height 1.`}>
        {(s) => <path d={curve((x) => h(x) / peak, 0, 1, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />}
      </Plot>
      <p className="mono-line">
        π∫₀¹ aⁿfₙ(x) sin πx dx = {show(I)} · bound πaⁿ/n! = {show(bound)}
      </p>
      <Readout>
        {bound < 1
          ? `For n = ${n} the integral is positive and less than πaⁿ/n! < 1. But if π² were ${a}/${b}, the proof shows this integral is an integer (it equals G(0) + G(1)). No integer lies strictly between 0 and 1, so π² ≠ ${a}/${b}. The same happens for every a/b, because aⁿ/n! → 0.`
          : `aⁿ/n! is still large (a = ${a}). It grows at first, but n! eventually wins: increase n until the bound πaⁿ/n! drops below 1.`}
      </Readout>
    </Viz>
  );
}
