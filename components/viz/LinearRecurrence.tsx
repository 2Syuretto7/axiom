"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const fmt = (x: number) => {
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  return x.toFixed(4);
};

type Fit = { kind: string; general: string; formula: string; value: (n: number) => number };

/** Fit a(n) = c1 a(n-1) + c2 a(n-2) with a(0), a(1) by the characteristic roots of r^2 - c1 r - c2 = 0. */
function fit(c1: number, c2: number, a0: number, a1: number): Fit {
  const disc = c1 * c1 + 4 * c2;
  if (c2 === 0) {
    return {
      kind: "degree one (c₂ = 0)",
      general: "α·c₁ⁿ",
      formula: `a(n) = ${fmt(a1)}·${fmt(c1)}ⁿ⁻¹ for n ≥ 1`,
      value: (n) => (n === 0 ? a0 : a1 * c1 ** (n - 1)),
    };
  }
  if (disc > 0) {
    const s = Math.sqrt(disc);
    const r1 = (c1 + s) / 2;
    const r2 = (c1 - s) / 2;
    const al1 = (a1 - a0 * r2) / (r1 - r2);
    const al2 = a0 - al1;
    return {
      kind: `two distinct real roots r₁ = ${fmt(r1)}, r₂ = ${fmt(r2)}`,
      general: "α₁r₁ⁿ + α₂r₂ⁿ",
      formula: `a(n) = ${fmt(al1)}·(${fmt(r1)})ⁿ + ${fmt(al2)}·(${fmt(r2)})ⁿ`,
      value: (n) => al1 * r1 ** n + al2 * r2 ** n,
    };
  }
  if (disc === 0) {
    const r0 = c1 / 2;
    const al2 = (a1 - a0 * r0) / r0;
    return {
      kind: `one double root r₀ = ${fmt(r0)}`,
      general: "(α₁ + α₂n)r₀ⁿ",
      formula: `a(n) = (${fmt(a0)} + ${fmt(al2)}n)·(${fmt(r0)})ⁿ`,
      value: (n) => (a0 + al2 * n) * r0 ** n,
    };
  }
  const re = c1 / 2;
  const im = Math.sqrt(-disc) / 2;
  const rho = Math.sqrt(re * re + im * im);
  const th = Math.atan2(im, re);
  // a(n) = rho^n (A cos n th + B sin n th); A = a0, rho (A cos th + B sin th) = a1
  const A = a0;
  const B = (a1 / rho - A * Math.cos(th)) / Math.sin(th);
  return {
    kind: `complex roots ${fmt(re)} ± ${fmt(im)}i, of modulus ρ = ${fmt(rho)} and argument θ = ${fmt((th * 180) / Math.PI)}°`,
    general: "ρⁿ(A cos nθ + B sin nθ)",
    formula: `a(n) = ${fmt(rho)}ⁿ(${fmt(A)} cos nθ + ${fmt(B)} sin nθ)`,
    value: (n) => rho ** n * (A * Math.cos(n * th) + B * Math.sin(n * th)),
  };
}

/** Rosen 8.2: run a second-order linear recurrence and compare it with the formula from its characteristic roots. */
export function LinearRecurrence() {
  const [c1, setC1] = useState(1);
  const [c2, setC2] = useState(2);
  const [a0, setA0] = useState(2);
  const [a1, setA1] = useState(7);
  const seq = [a0, a1];
  for (let n = 2; n <= 12; n++) seq.push(c1 * seq[n - 1] + c2 * seq[n - 2]);
  const f = fit(c1, c2, a0, a1);
  return (
    <Viz label="solving a linear recurrence">
      <Controls>
        <Stepper label="c1" value={c1} min={-6} max={6} onChange={setC1} />
        <Stepper label="c2" value={c2} min={-9} max={9} onChange={setC2} />
        <Stepper label="a0" value={a0} min={-9} max={9} onChange={setA0} />
        <Stepper label="a1" value={a1} min={-9} max={9} onChange={setA1} />
      </Controls>
      <p className="mono-line">
        a(n) = {c1}·a(n−1) {c2 < 0 ? "−" : "+"} {Math.abs(c2)}·a(n−2); characteristic equation r² {c1 > 0 ? "−" : "+"} {Math.abs(c1)}r{" "}
        {c2 > 0 ? "−" : "+"} {Math.abs(c2)} = 0
      </p>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>n</th>
            <th>by the recurrence</th>
            <th>by the formula</th>
          </tr>
        </thead>
        <tbody>
          {seq.map((v, n) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{v.toLocaleString("en-IN")}</td>
              <td className={Math.abs(f.value(n) - v) < 1e-6 * Math.max(1, Math.abs(v)) ? "" : "hot"}>{fmt(f.value(n))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`The characteristic equation has ${f.kind}. Every solution has the form ${f.general}, and the two constants are fixed by a(0) = ${a0} and a(1) = ${a1}: ${f.formula}. The two columns agree, up to rounding in the last decimal places when the roots are irrational. Try c1 = 6, c2 = −9 for a double root, and c1 = 2, c2 = −2 for complex roots.`}
      </Readout>
    </Viz>
  );
}
