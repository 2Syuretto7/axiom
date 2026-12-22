"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const N = 7;

const times = (a: number[], b: number[]) => a.map((_, n) => a.slice(0, n + 1).reduce((s, x, k) => s + x * b[n - k], 0));

/** The integer power r of a series with constant term 1, up to z^(N − 1). */
function power(a: number[], r: number): number[] {
  // From B = A^r follows A B′ = r A′ B, which gives the coefficients one at a time.
  const b = [1];
  for (let n = 1; n < N; n++) {
    let s = 0;
    for (let k = 1; k <= n; k++) s += (r * k - (n - k)) * a[k] * b[n - k];
    b.push(s / n);
  }
  return b.map((x) => (Number.isInteger(x) ? x : Math.round(x)));
}

/** The coefficients of 𝓑_t, by iterating 𝓑 = 1 + z𝓑^t. */
function series(t: number): number[] {
  let b: number[] = Array.from({ length: N }, (_, i) => (i === 0 ? 1 : 0));
  for (let i = 0; i < N; i++) b = [1, ...power(b, t).slice(0, N - 1)];
  return b;
}

/** The coefficient r(tk + r − 1)(tk + r − 2)…(tk + r − k + 1)/k! of Concrete Mathematics (5.60). */
function formula(t: number, r: number, k: number): number {
  if (k === 0) return 1;
  let p = r;
  for (let j = 1; j < k; j++) p *= t * k + r - j;
  for (let j = 2; j <= k; j++) p /= j;
  return Math.round(p);
}

/** Concrete Mathematics section 5.4: the generalised binomial series 𝓑_t(z) = 1 + z𝓑_t(z)^t and its powers, whose coefficients are C(tk + r, k)·r/(tk + r). */
export function GeneralisedBinomial() {
  const [t, setT] = useState(2);
  const [r, setR] = useState(1);
  const b = series(t);
  const direct = r === 1 ? b : power(b, r);
  const check = times(b, power(b, t));
  const known: Record<string, string> = {
    "0": "Here 𝓑₀(z) = 1 + z, and the coefficients of its powers are the binomial coefficients.",
    "1": "Here 𝓑₁(z) = 1/(1 − z), the geometric series.",
    "2": "Here 𝓑₂(z) is the generating function of the Catalan numbers.",
    "-1": "Here 𝓑₋₁(z) = (1 + √(1 + 4z))/2: after the first two terms, the Catalan numbers with alternating signs.",
  };
  return (
    <Viz label="Powers of the generalised binomial series">
      <Controls>
        <Stepper label="t" value={t} min={-2} max={4} onChange={setT} />
        <Stepper label="r" value={r} min={1} max={5} onChange={setR} />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>k</th>
              {direct.map((_, k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>from the equation</th>
              {direct.map((c, k) => (
                <td key={k}>{c}</td>
              ))}
            </tr>
            <tr>
              <th>from the theorem</th>
              {direct.map((_, k) => (
                <td key={k}>{formula(t, r, k)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {`Coefficients of z^k in the power 𝓑^${r} of the series 𝓑 with t = ${t}. The two rows ${direct.every((c, k) => c === formula(t, r, k)) ? "agree" : "differ"}. ${known[String(t)] ?? ""} For comparison, 𝓑 itself starts ${b.join(", ")} and 𝓑^${t + 1} starts ${check.join(", ")}.`}
      </Readout>
    </Viz>
  );
}
