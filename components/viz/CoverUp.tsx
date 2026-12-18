"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "a" | "b" | "c";
// Numerator coefficients (constant first) and the distinct roots of the denominator.
const F: Record<Key, { name: string; num: number[]; roots: number[] }> = {
  a: { name: "(2x + 3)/((x − 2)(x + 5))", num: [3, 2], roots: [2, -5] },
  b: { name: "x/((x + 1)(x + 2)(x + 3))", num: [0, 1], roots: [-1, -2, -3] },
  c: { name: "(x² + 1)/(x(x − 1)(x + 2))", num: [1, 0, 1], roots: [0, 1, -2] },
};
const poly = (c: number[], x: number) => c.reduceRight((acc, v) => acc * x + v, 0);

/** Partial fractions by covering up: near the root r, f(x) looks like A/(x − r), and A is f with the factor (x − r) removed, evaluated at r. */
export function CoverUp() {
  const [key, setKey] = useState<Key>("a");
  const [j, setJ] = useState(0);
  const { name, num, roots } = F[key];
  const k = Math.min(j, roots.length - 1);
  const coef = roots.map((r, i) => poly(num, r) / roots.reduce((p, q, m) => (m === i ? p : p * (r - q)), 1));
  const f = (x: number) => poly(num, x) / roots.reduce((p, q) => p * (x - q), 1);
  const r = roots[k];
  const A = coef[k];
  const term = (x: number) => A / (x - r);
  const rest = (x: number) => coef.reduce((p, c, i) => (i === k ? p : p + c / (x - roots[i])), 0);
  const den = roots.reduce((p, q, m) => (m === k ? p : p * (r - q)), 1);
  return (
    <Viz label="Partial fractions by covering up">
      <Controls>
        <Choice label="f" value={key} onChange={(v) => { setKey(v); setJ(0); }} options={(Object.keys(F) as Key[]).map((v) => ({ value: v, label: F[v].name }))} />
      </Controls>
      <Controls>
        <Stepper label="root" value={k} min={0} max={roots.length - 1} onChange={setJ} format={(i) => fmt(roots[i], 0)} />
      </Controls>
      <Plot xmin={-7} xmax={5} ymin={-5} ymax={5} width={480} height={280} label={`The graph of ${name}, the term ${fmt(A, 3)}/(x − ${fmt(r, 0)}), and their difference, which has no pole at ${fmt(r, 0)}.`}>
        {(s) => (
          <>
            <path d={curve(f, -7, 5, s, 800, 1e3, 4)} fill="none" stroke="currentColor" strokeWidth={2} />
            <path d={curve(term, -7, 5, s, 800, 1e3, 4)} fill="none" stroke="var(--link)" strokeWidth={2} strokeDasharray="5 4" />
            <path d={curve(rest, -7, 5, s, 800, 1e3, 4)} fill="none" stroke="var(--success)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        cover (x − {fmt(r, 0)}), put x = {fmt(r, 0)}: A = (numerator at {fmt(r, 0)}) / (other factors at {fmt(r, 0)}) = {fmt(poly(num, r), 3)} / {fmt(den, 3)} = {fmt(A, 4)}
      </p>
      <p className="mono-line">
        f = {coef.map((c, i) => `${fmt(c, 3)}/(x ${roots[i] < 0 ? "+" : "−"} ${fmt(Math.abs(roots[i]), 0)})`).join(" + ")}
      </p>
      <Readout>
        {`Near x = ${fmt(r, 0)} the black graph and the dashed term blow up together, and their difference (green) passes smoothly through x = ${fmt(r, 0)}. That is why A can be read off by deleting the factor x − ${fmt(r, 0)} and substituting x = ${fmt(r, 0)}.`}
      </Readout>
    </Viz>
  );
}
