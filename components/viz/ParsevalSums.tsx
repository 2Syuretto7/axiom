"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FEX, FKEYS, type FKey } from "./fourierExamples";

/** Rudin 8.16: (1/2π)∫|f|² = Σ |cₙ|². In the real form this is a₀² + ½ Σ (aₙ² + bₙ²). */
export function ParsevalSums() {
  const [key, setKey] = useState<FKey>("saw");
  const [N, setN] = useState(10);
  const e = FEX[key];
  const sums: number[] = [];
  let s = e.a0 * e.a0;
  sums.push(s);
  for (let n = 1; n <= 60; n++) {
    s += 0.5 * (e.a(n) ** 2 + e.b(n) ** 2);
    sums.push(s);
  }
  const target = e.norm2;
  const notes: Record<FKey, string> = {
    square: "Here 1 = (8/π²) Σ_{odd n} 1/n², so Σ_{odd n} 1/n² = π²/8.",
    saw: "Here π²/3 = 2 Σ 1/n², so Σ 1/n² = π²/6.",
    abs: "Here π²/3 = π²/4 + (8/π²) Σ_{odd n} 1/n⁴, so Σ_{odd n} 1/n⁴ = π⁴/96.",
    parab: "Here π⁴/5 = π⁴/9 + 8 Σ 1/n⁴, so Σ 1/n⁴ = π⁴/90.",
  };
  return (
    <Viz label="Parseval's identity, term by term">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={FKEYS.map((k) => ({ value: k, label: FEX[k].name }))} />
        <Stepper label="terms up to N" value={N} min={0} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={60} ymin={0} ymax={target * 1.15} width={480} height={260} label={`Partial sums of the energy series for the ${e.name}, against the mean square of the function.`}>
        {(sc) => (
          <>
            <line x1={sc.x(0)} x2={sc.x(60)} y1={sc.y(target)} y2={sc.y(target)} stroke="var(--success)" strokeDasharray="5 4" strokeWidth={2} />
            <polyline points={sums.map((v, n) => `${sc.x(n)},${sc.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.4} />
            <circle cx={sc.x(N)} cy={sc.y(sums[N])} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`(1/2π)∫|f|² = ${fmt(target, 6)}. Sum of |cₙ|² for |n| ≤ ${N}: ${fmt(sums[N], 6)}, missing ${fmt(target - sums[N], 6)}. ${notes[key]}`}
      </Readout>
    </Viz>
  );
}
