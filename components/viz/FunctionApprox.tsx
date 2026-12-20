"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const PI = Math.PI;

const TARGETS = {
  sin: { label: "sin x", f: (x: number) => Math.sin(x) },
  abs: { label: "|x|", f: (x: number) => Math.abs(x) },
  step: { label: "sign x", f: (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0) },
} as const;
type Key = keyof typeof TARGETS;

/** Legendre polynomials P_0, ..., P_n at t, by the three-term recurrence. */
function legendre(n: number, t: number): number[] {
  const P = [1, t];
  for (let k = 1; k < n; k++) P.push(((2 * k + 1) * t * P[k] - k * P[k - 1]) / (k + 1));
  return P.slice(0, n + 1);
}

/** Composite Simpson's rule on [a, b] with an even number of pieces. */
function simpson(g: (x: number) => number, a: number, b: number, m = 1200): number {
  const h = (b - a) / m;
  let s = g(a) + g(b);
  for (let i = 1; i < m; i++) s += (i % 2 ? 4 : 2) * g(a + i * h);
  return (s * h) / 3;
}

function taylorSin(n: number, x: number): number {
  let s = 0;
  let term = x;
  for (let k = 1; k <= n; k += 2) {
    s += term;
    term *= (-x * x) / ((k + 1) * (k + 2));
  }
  return s;
}

/** Axler 6.61 to 6.63 and Hoffman and Kunze 8.2 (best approximation): the orthogonal projection of a function onto P_n with ⟨f, g⟩ = ∫ f g over [−π, π], computed through the orthogonal Legendre basis, compared with the Taylor polynomial. */
export function FunctionApprox() {
  const [key, setKey] = useState<Key>("sin");
  const [n, setN] = useState(3);
  const f = TARGETS[key].f;

  // Projection onto P_n: in t = x/π the Legendre polynomials are orthogonal on [−1, 1] with ‖P_k‖² = 2/(2k + 1).
  const coeffs: number[] = [];
  for (let k = 0; k <= n; k++) {
    const num = simpson((t) => f(PI * t) * legendre(n, t)[k], -1, 1);
    coeffs.push(((2 * k + 1) / 2) * num);
  }
  const proj = (x: number) => {
    const P = legendre(n, x / PI);
    return coeffs.reduce((acc, c, k) => acc + c * P[k], 0);
  };
  const errProj = Math.sqrt(simpson((x) => (f(x) - proj(x)) ** 2, -PI, PI));
  const hasTaylor = key === "sin";
  const errTaylor = hasTaylor ? Math.sqrt(simpson((x) => (f(x) - taylorSin(n, x)) ** 2, -PI, PI)) : 0;
  const norm = Math.sqrt(simpson((x) => f(x) ** 2, -PI, PI));

  return (
    <Viz label="Best approximation of a function by polynomials">
      <Controls>
        <Choice label="function f" options={(Object.keys(TARGETS) as Key[]).map((x) => ({ value: x, label: TARGETS[x].label }))} value={key} onChange={setKey} />
        <Stepper label="degree n" value={n} min={0} max={7} onChange={setN} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-PI} xmax={PI} ymin={-2} ymax={3.5} width={440} height={320} label="the function, its orthogonal projection onto polynomials of degree at most n, and (for sin x) its Taylor polynomial">
          {(sc) => (
            <>
              <path d={curve(f, -PI, PI, sc)} fill="none" stroke="currentColor" strokeWidth={2.4} />
              {hasTaylor && <path d={curve((x) => Math.max(-5, Math.min(5, taylorSin(n, x))), -PI, PI, sc)} fill="none" stroke="var(--error)" strokeWidth={1.6} strokeDasharray="6 4" />}
              <path d={curve(proj, -PI, PI, sc)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The blue curve is P_U f, the orthogonal projection of f onto U = P_{n}(ℝ) for ⟨f, g⟩ = ∫ f g over [−π, π]. Its distance from f is ‖f − P_U f‖ = {fmt(errProj)}, compared with ‖f‖ = {fmt(norm)}; no polynomial of degree at most {n} comes closer in this norm.{" "}
        {hasTaylor
          ? `The red dashed curve is the Taylor polynomial of degree ${n} at 0, which is excellent near 0 but has distance ${fmt(errTaylor)} from sin x over the whole interval.`
          : "This f has no Taylor polynomial at 0, but the projection still exists, because it only needs inner products."}
        {key !== "abs" && n % 2 === 0 && n > 0 ? ` Since f is odd, its projection onto P_${n} is the same as onto P_${n - 1}: the even Legendre polynomials are orthogonal to f.` : ""}
        {key === "abs" && n % 2 === 1 ? ` Since |x| is even, its projection onto P_${n} is the same as onto P_${n - 1}.` : ""}
      </Readout>
    </Viz>
  );
}
