"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Key = "fib" | "random" | "domino" | "fan" | "code";

const s3 = Math.sqrt(3);
const s5 = Math.sqrt(5);
const phi = (1 + s5) / 2;
const phiHat = (1 - s5) / 2;

const CASES: Record<
  Key,
  { label: string; rec: string; step1: string; G: string; formula: string; first: (N: number) => number[]; closed: (n: number) => number }
> = {
  fib: {
    label: "Fibonacci",
    rec: "g₀ = 0, g₁ = 1, gₙ = gₙ₋₁ + gₙ₋₂",
    step1: "gₙ = gₙ₋₁ + gₙ₋₂ + [n = 1]",
    G: "G(z) = z/(1 − z − z²) = z/((1 − φz)(1 − φ̂z))",
    formula: "gₙ = (φⁿ − φ̂ⁿ)/√5",
    first: (N) => {
      const g = [0, 1];
      for (let n = 2; n < N; n++) g.push(g[n - 1] + g[n - 2]);
      return g;
    },
    closed: (n) => (phi ** n - phiHat ** n) / s5,
  },
  random: {
    label: "gₙ = gₙ₋₁ + 2gₙ₋₂ + (−1)ⁿ",
    rec: "g₀ = g₁ = 1, gₙ = gₙ₋₁ + 2gₙ₋₂ + (−1)ⁿ",
    step1: "gₙ = gₙ₋₁ + 2gₙ₋₂ + (−1)ⁿ[n ≥ 0] + [n = 1]",
    G: "G(z) = (1 + z + z²)/((1 − 2z)(1 + z)²)",
    formula: "gₙ = (7/9)2ⁿ + (n/3 + 2/9)(−1)ⁿ",
    first: (N) => {
      const g = [1, 1];
      for (let n = 2; n < N; n++) g.push(g[n - 1] + 2 * g[n - 2] + (n % 2 === 0 ? 1 : -1));
      return g;
    },
    closed: (n) => (7 / 9) * 2 ** n + (n / 3 + 2 / 9) * (n % 2 === 0 ? 1 : -1),
  },
  domino: {
    label: "3 × n dominoes",
    rec: "Uₙ = 2Vₙ₋₁ + Uₙ₋₂, Vₙ = Uₙ₋₁ + Vₙ₋₂, U₀ = 1, V₀ = 0",
    step1: "Uₙ = 2Vₙ₋₁ + Uₙ₋₂ + [n = 0], Vₙ = Uₙ₋₁ + Vₙ₋₂",
    G: "U(z) = (1 − z²)/(1 − 4z² + z⁴), roots of 1 − 4w + w² at 1/(2 ± √3)",
    formula: "U₂ₘ = (2 + √3)ᵐ/(3 − √3) + (2 − √3)ᵐ/(3 + √3), and U_odd = 0",
    first: (N) => {
      const U = [1, 0];
      const V = [0, 1];
      for (let n = 2; n < N; n++) {
        U.push(2 * V[n - 1] + U[n - 2]);
        V.push(U[n - 1] + V[n - 2]);
      }
      return U;
    },
    closed: (n) => (n % 2 === 1 ? 0 : (2 + s3) ** (n / 2) / (3 - s3) + (2 - s3) ** (n / 2) / (3 + s3)),
  },
  fan: {
    label: "spanning trees of fans",
    rec: "f₀ = 0, fₙ = fₙ₋₁ + (f₀ + ⋯ + fₙ₋₁) + 1",
    step1: "fₙ = fₙ₋₁ + Σ_{k<n} fₖ + [n > 0]",
    G: "F(z) = zF + F·z/(1 − z) + z/(1 − z), so F(z) = z/(1 − 3z + z²)",
    formula: "fₙ = F₂ₙ, the even-numbered Fibonacci numbers",
    first: (N) => {
      const f = [0];
      for (let n = 1; n < N; n++) {
        let s = 0;
        for (let k = 0; k < n; k++) s += f[k];
        f.push(f[n - 1] + s + 1);
      }
      return f;
    },
    closed: (n) => (phi ** (2 * n) - phiHat ** (2 * n)) / s5,
  },
  code: {
    label: "codewords with an even number of 0s",
    rec: "a₀ = 1, aₙ = 8aₙ₋₁ + 10ⁿ⁻¹",
    step1: "aₙ = 8aₙ₋₁ + 10ⁿ⁻¹[n ≥ 1] + [n = 0]",
    G: "G(z) − 1 = 8zG(z) + z/(1 − 10z), so G(z) = (1 − 9z)/((1 − 8z)(1 − 10z))",
    formula: "aₙ = (8ⁿ + 10ⁿ)/2",
    first: (N) => {
      const g = [1];
      for (let n = 1; n < N; n++) g.push(8 * g[n - 1] + 10 ** (n - 1));
      return g;
    },
    closed: (n) => (8 ** n + 10 ** n) / 2,
  },
};

/** Concrete Mathematics 7.3: the four steps, from recurrence to generating function to closed form. */
export function RationalExpansion() {
  const [key, setKey] = useState<Key>("random");
  const C = CASES[key];
  const N = 11;
  const g = C.first(N);
  return (
    <Viz label="solving recurrences in four steps">
      <Controls>
        <Choice
          label="recurrence"
          options={(Object.keys(CASES) as Key[]).map((k) => ({ value: k, label: CASES[k].label }))}
          value={key}
          onChange={setKey}
        />
      </Controls>
      <ol style={{ margin: "0.5em auto", maxWidth: "40em" }}>
        <li>One equation for all n: {C.step1}</li>
        <li>Multiply by zⁿ and sum over n.</li>
        <li>Solve: {C.G}</li>
        <li>Expand by partial fractions: {C.formula}</li>
      </ol>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          <tr>
            <th>n</th>
            {g.map((_, n) => (
              <th key={n}>{n}</th>
            ))}
          </tr>
          <tr>
            <th>recurrence</th>
            {g.map((v, n) => (
              <td key={n}>{v.toLocaleString("en-IN")}</td>
            ))}
          </tr>
          <tr>
            <th>formula</th>
            {g.map((_, n) => (
              <td key={n} className="hot">
                {Math.round(C.closed(n)).toLocaleString("en-IN")}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>{`${C.rec}. The formula row rounds the closed form to the nearest integer; it agrees with the recurrence in every column.`}</Readout>
    </Viz>
  );
}
