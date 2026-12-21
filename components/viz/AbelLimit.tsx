"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "log2" | "leibniz" | "grandi";
const EX: Record<Key, { name: string; a: (n: number) => number; f: (x: number) => number; value: number; note: string }> = {
  log2: { name: "Σ (−1)ⁿ⁺¹/n (n ≥ 1)", a: (n) => (n === 0 ? 0 : (n % 2 === 1 ? 1 : -1) / n), f: (x) => Math.log(1 + x), value: Math.log(2), note: "The series converges, so by Abel's theorem its sum is lim log(1 + x) = log 2." },
  leibniz: { name: "Σ (−1)ᵏ/(2k + 1), as coefficients of x²ᵏ⁺¹", a: (n) => (n % 2 === 0 ? 0 : ((n - 1) / 2) % 2 === 0 ? 1 / n : -1 / n), f: Math.atan, value: Math.PI / 4, note: "The series converges, so its sum is lim arctan x = π/4 (Leibniz)." },
  grandi: { name: "Σ (−1)ⁿ (Grandi's series)", a: (n) => (n % 2 === 0 ? 1 : -1), f: (x) => 1 / (1 + x), value: 0.5, note: "The series diverges: its partial sums alternate 1, 0, 1, 0. Yet f(x) = 1/(1 + x) → ½. Abel's theorem has no converse, and ½ is the Abel sum (and the Cesàro sum)." },
};

/** Rudin 8.2 and Apostol 9.31 (Abel's limit theorem): if Σ aₙ converges, then f(x) = Σ aₙxⁿ → Σ aₙ as x ↑ 1. */
export function AbelLimit() {
  const [key, setKey] = useState<Key>("log2");
  const [N, setN] = useState(10);
  const ex = EX[key];
  const xs = Array.from({ length: 300 }, (_, i) => (0.999 * i) / 299);
  const partial: number[] = [];
  let s = 0;
  for (let n = 0; n <= N; n++) {
    s += ex.a(n);
    partial.push(s);
  }
  return (
    <Viz label="Abel's theorem: the radial limit">
      <Controls>
        <Choice label="Series" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="partial sums shown" value={N} min={2} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={1.25} ymin={-0.1} ymax={1.2} width={480} height={300} label={`The function f(x) = Σ aₙxⁿ on [0, 1) for ${ex.name}, and the partial sums of Σ aₙ plotted to the right of x = 1.`}>
        {(sc) => (
          <>
            <line x1={sc.x(0)} x2={sc.x(1.25)} y1={sc.y(ex.value)} y2={sc.y(ex.value)} stroke="var(--success)" strokeDasharray="5 4" />
            <line x1={sc.x(1)} x2={sc.x(1)} y1={sc.y(-0.1)} y2={sc.y(1.2)} stroke="currentColor" opacity={0.3} />
            <polyline points={xs.map((x) => `${sc.x(x)},${sc.y(ex.f(x))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            {partial.map((p, n) => (
              <circle key={n} cx={sc.x(1.02 + (0.21 * n) / N)} cy={sc.y(p)} r={2.5} fill="var(--error)" />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`Blue: f(x) for 0 ≤ x < 1. Red dots, right of x = 1: the partial sums s₀ to s${N}, the last being ${fmt(partial[partial.length - 1], 4)}. Dashed: ${fmt(ex.value, 4)}. ${ex.note}`}</Readout>
    </Viz>
  );
}
