"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** C(r, k) for real r and integer k (zero for k < 0). */
function C(r: number, k: number): number {
  if (k < 0) return 0;
  let p = 1;
  for (let i = 0; i < k; i++) p = (p * (r - i)) / (i + 1);
  return p;
}

type P = "ratios" | "sorting" | "exam" | "three" | "menacing";

const nice = (v: number) => {
  const r = Math.round(v);
  if (Math.abs(v - r) < 1e-9) return String(r);
  return Number(v.toPrecision(10)).toString();
};

/** Concrete Mathematics 5.2: evaluate each sum term by term and compare with the closed form. */
export function BinomialSums() {
  const [p, setP] = useState<P>("ratios");
  const [a, setA] = useState(2);
  const [b, setB] = useState(4);
  const terms: number[] = [];
  let sumText = "";
  let closed = 0;
  let closedText = "";
  let note = "";
  let A = a;
  let B = b;
  if (p === "ratios") {
    // sum_{k=0}^{m} C(m,k)/C(n,k) = (n+1)/(n+1-m), n >= m >= 0
    const m = Math.min(a, b);
    const n = b;
    A = m;
    B = n;
    for (let k = 0; k <= m; k++) terms.push(C(m, k) / C(n, k));
    sumText = `sum over 0 ≤ k ≤ ${m} of C(${m}, k)/C(${n}, k)`;
    closed = (n + 1) / (n + 1 - m);
    closedText = `(n + 1)/(n + 1 − m) = ${n + 1}/${n + 1 - m}`;
    note = "Trinomial revision turns the quotient into C(n − k, m − k)/C(n, m); parallel summation and absorption finish it.";
  } else if (p === "sorting") {
    // T = sum_{k=0}^{n} k C(m-k-1, m-n-1)/C(m, n) = n/(m-n+1), m > n >= 0
    const n = Math.min(a, b - 1);
    const m = b;
    A = n;
    B = m;
    for (let k = 0; k <= n; k++) terms.push((k * C(m - k - 1, m - n - 1)) / C(m, n));
    sumText = `sum over 0 ≤ k ≤ ${n} of k C(${m} − k − 1, ${m - n - 1})/C(${m}, ${n})`;
    closed = n / (m - n + 1);
    closedText = `n/(m − n + 1) = ${n}/${m - n + 1}`;
    note = "Write k = m − (m − k), absorb, and sum on the upper index twice.";
  } else if (p === "exam") {
    // R_m = sum_{k <= m} C(m-k, k)(-1)^k, periodic with period 6
    const m = b;
    B = m;
    for (let k = 0; 2 * k <= m; k++) terms.push(C(m - k, k) * (k % 2 === 0 ? 1 : -1));
    sumText = `R_${m} = sum over k of C(${m} − k, k)(−1)^k`;
    closed = [1, 1, 0, -1, -1, 0][m % 6];
    closedText = `the value for m mod 6 = ${m % 6} in the cycle 1, 1, 0, −1, −1, 0`;
    note = "The addition formula gives R_m = R_{m−1} − R_{m−2}, so R_m = −R_{m−3} and the values repeat with period 6.";
  } else if (p === "three") {
    // sum_k C(n,k) C(s,k) k = s C(n+s-1, n-1)
    const n = a;
    const s = b;
    for (let k = 0; k <= Math.min(n, s); k++) terms.push(C(n, k) * C(s, k) * k);
    sumText = `sum over k of C(${n}, k) C(${s}, k) k`;
    closed = s * C(n + s - 1, n - 1);
    closedText = `s C(n + s − 1, n − 1) = ${s}·C(${n + s - 1}, ${n - 1})`;
    note = "Absorb k into C(s, k), then use Vandermonde's convolution.";
  } else {
    // sum_{k>=0} C(n+k, 2k) C(2k, k) (-1)^k/(k+1) = [n = 0]
    const n = b;
    B = n;
    for (let k = 0; k <= n; k++) terms.push((C(n + k, 2 * k) * C(2 * k, k) * (k % 2 === 0 ? 1 : -1)) / (k + 1));
    sumText = `sum over k ≥ 0 of C(${n} + k, 2k) C(2k, k)(−1)^k/(k + 1)`;
    closed = n === 0 ? 1 : 0;
    closedText = "[n = 0]";
    note = "Trinomial revision, absorption, then (5.24). A careless use of symmetry gives 0 even for n = 0.";
  }
  const total = terms.reduce((s, t) => s + t, 0);
  const usesA = p === "ratios" || p === "sorting" || p === "three";
  return (
    <Viz label="checking binomial sums">
      <Controls>
        <Choice
          label="problem"
          options={[
            { value: "ratios", label: "1 ratios" },
            { value: "sorting", label: "2 sorting" },
            { value: "exam", label: "3 old exam" },
            { value: "three", label: "5 three factors" },
            { value: "menacing", label: "6 menacing" },
          ]}
          value={p}
          onChange={setP}
        />
        {usesA ? <Stepper label={p === "ratios" ? "m" : "n"} value={A} min={0} max={12} onChange={setA} /> : null}
        <Stepper label={p === "ratios" || p === "menacing" ? "n" : p === "three" ? "s" : "m"} value={B} min={p === "sorting" ? 1 : 0} max={p === "exam" ? 40 : 16} onChange={setB} />
      </Controls>
      <div className="mono-line" style={{ textAlign: "center", wordBreak: "break-word" }}>
        {terms.map((t) => nice(t)).join(" + ").replace(/\+ -/g, "− ")}
      </div>
      <Readout>
        {`${sumText}: the terms add up to ${nice(total)}. Closed form ${closedText} = ${nice(closed)}. ${note}`}
      </Readout>
    </Viz>
  );
}
