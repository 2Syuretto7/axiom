"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sq" | "cube" | "wave";
const FN: Record<Key, { name: string; f: (x: number) => number; lo: number; hi: number }> = {
  sq: { name: "x² on [0, 2]", f: (x) => x * x, lo: 0, hi: 4.2 },
  cube: { name: "x³ − 3x² + 3 on [0, 2]", f: (x) => x ** 3 - 3 * x * x + 3, lo: 0, hi: 3.4 },
  wave: { name: "1 + sin(3x)/2 on [0, 2]", f: (x) => 1 + Math.sin(3 * x) / 2, lo: 0, hi: 1.8 },
};
const A = 0;
const B = 2;

function uniform(n: number): number[] {
  return Array.from({ length: n + 1 }, (_, i) => A + ((B - A) * i) / n);
}
function sums(f: (x: number) => number, P: number[]) {
  let L = 0;
  let U = 0;
  const bars: { x0: number; x1: number; m: number; M: number }[] = [];
  for (let i = 1; i < P.length; i++) {
    let m = Infinity;
    let M = -Infinity;
    for (let k = 0; k <= 60; k++) {
      const v = f(P[i - 1] + ((P[i] - P[i - 1]) * k) / 60);
      m = Math.min(m, v);
      M = Math.max(M, v);
    }
    L += m * (P[i] - P[i - 1]);
    U += M * (P[i] - P[i - 1]);
    bars.push({ x0: P[i - 1], x1: P[i], m, M });
  }
  return { L, U, bars };
}

/** Two partitions and their common refinement: refining raises lower sums and lowers upper sums, so every lower sum is below every upper sum. */
export function PartitionRefine() {
  const [key, setKey] = useState<Key>("sq");
  const [n1, setN1] = useState(2);
  const [n2, setN2] = useState(3);
  const F = FN[key];
  const P1 = uniform(n1);
  const P2 = uniform(n2);
  const P = Array.from(new Set([...P1, ...P2].map((t) => Math.round(t * 1e9) / 1e9))).sort((x, y) => x - y);
  const s1 = sums(F.f, P1);
  const s2 = sums(F.f, P2);
  const s = sums(F.f, P);
  return (
    <Viz label="refining a partition">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={(Object.keys(FN) as Key[]).map((k) => ({ value: k, label: FN[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="pieces in P₁" value={n1} min={1} max={12} onChange={setN1} />
        <Stepper label="pieces in P₂" value={n2} min={1} max={12} onChange={setN2} />
      </Controls>
      <Plot xmin={A - 0.1} xmax={B + 0.1} ymin={F.lo - 0.2} ymax={F.hi} width={460} height={280} label={`Lower and upper rectangles for ${F.name} on the common refinement of P₁ and P₂, which has ${P.length - 1} pieces.`}>
        {(sc) => (
          <>
            {s.bars.map((b) => (
              <g key={b.x0}>
                <rect x={sc.x(b.x0)} y={sc.y(b.M)} width={sc.x(b.x1) - sc.x(b.x0)} height={sc.y(b.m) - sc.y(b.M)} fill="var(--error)" opacity={0.25} />
                <rect x={sc.x(b.x0)} y={sc.y(b.m)} width={sc.x(b.x1) - sc.x(b.x0)} height={sc.y(0) - sc.y(b.m)} fill="var(--success)" opacity={0.3} stroke="var(--success)" strokeWidth={0.5} />
              </g>
            ))}
            <path d={curve(F.f, A, B, sc, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <div className="viz-table">
        <table>
          <tbody>
            <tr>
              <td>L(f, P₁)</td>
              <td>{fmt(s1.L, 4)}</td>
              <td>U(f, P₁)</td>
              <td>{fmt(s1.U, 4)}</td>
            </tr>
            <tr>
              <td>L(f, P₂)</td>
              <td>{fmt(s2.L, 4)}</td>
              <td>U(f, P₂)</td>
              <td>{fmt(s2.U, 4)}</td>
            </tr>
            <tr>
              <td className="hot">L(f, P), P = P₁ ∪ P₂</td>
              <td>{fmt(s.L, 4)}</td>
              <td className="hot">U(f, P)</td>
              <td>{fmt(s.U, 4)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {`P has ${P.length - 1} pieces. L(f, P₁) = ${fmt(s1.L, 4)} ≤ L(f, P) = ${fmt(s.L, 4)} ≤ U(f, P) = ${fmt(s.U, 4)} ≤ U(f, P₂) = ${fmt(s2.U, 4)}: the lower sum of one partition is below the upper sum of the other, because both are compared through their common refinement.`}
      </Readout>
    </Viz>
  );
}
