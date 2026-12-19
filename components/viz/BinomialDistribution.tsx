"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

function binom(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

/** Rosen 7.2, Theorem 2: the binomial distribution b(k; n, p) = C(n, k) p^k q^(n − k). */
export function BinomialDistribution() {
  const [n, setN] = useState(7);
  const [p100, setP100] = useState(67);
  const [k, setK] = useState(4);
  const p = p100 / 100;
  const kk = Math.min(k, n);
  const probs = Array.from({ length: n + 1 }, (_, j) => binom(n, j) * p ** j * (1 - p) ** (n - j));
  const maxP = Math.max(...probs);
  const total = probs.reduce((a, b) => a + b, 0);
  const W = Math.max(8, Math.min(36, Math.floor(480 / (n + 1)) - 2));
  return (
    <Viz label="binomial distribution">
      <Controls>
        <Stepper label="trials n" value={n} min={1} max={40} onChange={setN} />
        <Stepper label="success probability p" value={p100} min={0} max={100} onChange={setP100} format={(v) => (v / 100).toFixed(2)} />
        <Stepper label="successes k" value={kk} min={0} max={n} onChange={setK} />
      </Controls>
      <div style={{ display: "flex", gap: 2, alignItems: "flex-end", justifyContent: "center", height: 150 }}>
        {probs.map((q, j) => (
          <div key={j} style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 10 }}>
            <div style={{ width: W, height: maxP > 0 ? (130 * q) / maxP : 0, background: j === kk ? "var(--error)" : "var(--link)" }} />
            {n <= 20 || j % 5 === 0 ? j : "\u00a0"}
          </div>
        ))}
      </div>
      <Readout>
        {`b(${kk}; ${n}, ${p.toFixed(2)}) = C(${n}, ${kk}) · ${p.toFixed(2)}^${kk} · ${(1 - p).toFixed(2)}^${n - kk} = ${binom(n, kk).toLocaleString("en-IN")} × ${(p ** kk * (1 - p) ** (n - kk)).toPrecision(4)} = ${probs[kk].toPrecision(4)}. Each sequence with ${kk} successes has probability p^k q^(n−k), and there are C(n, k) of them. The bars add up to (p + q)^n = ${total.toFixed(4)}. The tallest bar sits near np = ${(n * p).toFixed(2)}.`}
      </Readout>
    </Viz>
  );
}
