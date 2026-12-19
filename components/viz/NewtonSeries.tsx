"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type F = "cube" | "pow2" | "fact" | "lnfact";

/** ln Γ(z) for z > 0 (Lanczos approximation). */
function lnGamma(z: number): number {
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGamma(1 - z);
  const x0 = z - 1;
  let a = c[0];
  const t = x0 + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x0 + i);
  return 0.5 * Math.log(2 * Math.PI) + (x0 + 0.5) * Math.log(t) - t + Math.log(a);
}

const lnFact = (k: number) => {
  let s = 0;
  for (let i = 2; i <= k; i++) s += Math.log(i);
  return s;
};

const FS: Record<F, { label: string; at: (k: number) => number; truth: (x: number) => number }> = {
  cube: { label: "x³", at: (k) => k ** 3, truth: (x) => x ** 3 },
  pow2: { label: "2^x", at: (k) => 2 ** k, truth: (x) => 2 ** x },
  fact: { label: "x!", at: (k) => Math.exp(lnFact(k)), truth: (x) => Math.exp(lnGamma(x + 1)) },
  lnfact: { label: "ln x!", at: (k) => lnFact(k), truth: (x) => lnGamma(x + 1) },
};

/** C(x, n) for real x. */
function binom(x: number, n: number): number {
  let p = 1;
  for (let i = 0; i < n; i++) p = (p * (x - i)) / (i + 1);
  return p;
}

const show = (v: number) => {
  if (!Number.isFinite(v)) return "overflow";
  if (Math.abs(v) >= 1e7 || (Math.abs(v) < 1e-4 && v !== 0)) return v.toExponential(4);
  return Number(v.toPrecision(8)).toString();
};

/** Concrete Mathematics (5.44): f(x) = sum_n Δ^n f(0) C(x, n), and Stirling's attempts to interpolate x!. */
export function NewtonSeries() {
  const [f, setF] = useState<F>("lnfact");
  const [x2, setX2] = useState(1); // x = x2/2
  const [N, setN] = useState(12);
  const x = x2 / 2;
  const F0 = FS[f];
  // Δ^n f(0) = sum_k C(n, k)(-1)^(n-k) f(k)
  const rows: { n: number; d: number; term: number; partial: number }[] = [];
  let partial = 0;
  for (let n = 0; n < N; n++) {
    let d = 0;
    for (let k = 0; k <= n; k++) d += binom(n, k) * ((n - k) % 2 === 0 ? 1 : -1) * F0.at(k);
    if (f === "fact" || f === "cube" || f === "pow2") d = Math.round(d);
    const term = d * binom(x, n);
    partial += term;
    rows.push({ n, d, term, partial });
  }
  const truth = F0.truth(x);
  return (
    <Viz label="Newton series">
      <Controls>
        <Choice
          label="function"
          options={(Object.keys(FS) as F[]).map((k) => ({ value: k, label: FS[k].label }))}
          value={f}
          onChange={setF}
        />
        <Stepper label="x" value={x2} min={0} max={12} onChange={setX2} format={(v) => (v % 2 === 0 ? `${v / 2}` : `${v}/2`)} />
        <Stepper label="terms" value={N} min={1} max={24} onChange={setN} />
      </Controls>
      <div style={{ maxHeight: 300, overflow: "auto" }}>
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>n</th>
              <th>Δⁿf(0)</th>
              <th>Δⁿf(0)·C(x, n)</th>
              <th>partial sum</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.n}>
                <td>{r.n}</td>
                <td className="mono-line">{show(r.d)}</td>
                <td className="mono-line">{show(r.term)}</td>
                <td className="mono-line">{show(r.partial)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`f(x) = ${F0.label} at x = ${x2 % 2 === 0 ? x : `${x2}/2`}: true value ${show(truth)}${f === "fact" || f === "lnfact" ? " (for non-integers, through the gamma function)" : ""}, Newton series with ${N} terms ${show(partial)}. ${
          x2 % 2 === 0
            ? "At a nonnegative integer x the series stops after x + 1 terms and is exact."
            : f === "cube"
              ? "A polynomial of degree 3 has Δⁿf = 0 for n > 3, so the series is exact everywhere."
              : f === "pow2"
                ? "Here Δⁿf(0) = 1 and the series is the binomial theorem for (1 + 1)^x, which converges."
                : f === "fact"
                  ? "The coefficients Δⁿ(x!) at 0 are the subfactorials 1, 0, 1, 2, 9, 44, 265, ..., which grow like n!/e: the series diverges, as Stirling found."
                  : "Stirling's second attempt: the differences of ln x! shrink, and the series converges, slowly, to ln((1/2)!) = ln(√π/2) at x = 1/2."
        }`}
      </Readout>
    </Viz>
  );
}
