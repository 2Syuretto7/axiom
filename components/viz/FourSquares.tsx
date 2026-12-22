"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

/** The ways to write n as a sum of four squares, drawn as squares of equal total area. */
export function FourSquares() {
  const [n, setN] = useState(30);
  const ways: number[][] = [];
  for (let a = 0; a * a <= n; a++) for (let b = 0; b <= a; b++) for (let e = 0; e <= b; e++) for (let d = 0; d <= e; d++) if (a * a + b * b + e * e + d * d === n) ways.push([a, b, e, d]);
  ways.reverse();
  const count = (w: number[]) => {
    const seen: Record<number, number> = {};
    for (const v of w) seen[v] = (seen[v] ?? 0) + 1;
    const orders = Object.values(seen).reduce((p, m) => p / [1, 1, 2, 6, 24][m], 24);
    return { orders, signs: 2 ** w.filter((v) => v > 0).length };
  };
  const total = ways.reduce((s, w) => s + count(w).orders * count(w).signs, 0);
  const divisors = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  const kept = divisors.filter((d) => d % 4 !== 0);
  const unit = 62 / Math.sqrt(n);
  const line = 78;
  return (
    <Viz label="four squares">
      <Controls><NumberField label="n" value={n} min={1} max={100} onChange={setN} /></Controls>
      <svg viewBox={`0 0 600 ${ways.length * line + 6}`} role="img" aria-label={`Ways to write ${n} as a sum of four squares`} style={{ width: "100%", height: "auto" }}>
        {ways.map((w, j) => {
          const { orders, signs } = count(w);
          let x = 6;
          const base = (j + 1) * line - 8;
          return (
            <g key={w.join("-")}>
              {w.map((v, i) => { const left = x; x += v * unit + 6; return v ? <rect key={i} x={left} y={base - v * unit} width={v * unit} height={v * unit} fill="currentColor" fillOpacity={0.2} stroke="currentColor" strokeWidth={1.5} className="tone-a" /> : null; })}
              <text x={190} y={base - 22} className="geo-label">{w.map((v) => `${v}²`).join(" + ")}</text>
              <text x={390} y={base - 22} className="geo-label">{orders} orders · {signs} signs = {orders * signs}</text>
            </g>
          );
        })}
      </svg>
      <Readout>Together r₄({n}) = {total}. Divisors of {n} not divisible by 4: {kept.join(", ")}, with the sum {kept.reduce((s, d) => s + d, 0)}; 8 times this is {8 * kept.reduce((s, d) => s + d, 0)}.</Readout>
    </Viz>
  );
}
