"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The lattice points (x, y) with x, y ≥ 1 and xy ≤ N: counted by columns they give Σ [N/x], counted along hyperbolas xy = n they give Σ τ(n). */
export function HyperbolaPoints() {
  const [N, setN] = useState(12);
  const [hl, setHl] = useState(6);
  const W = 380;
  const H = 380;
  const pad = 28;
  const s = (W - 2 * pad) / N;
  const X = (x: number) => pad + x * s;
  const Y = (y: number) => H - pad - y * s;
  const pts: { x: number; y: number }[] = [];
  for (let x = 1; x <= N; x++) for (let y = 1; x * y <= N; y++) pts.push({ x, y });
  let curve = "";
  for (let i = 0; i <= 200; i++) {
    const x = 1 + ((N - 1) * i) / 200;
    curve += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(N / x).toFixed(1)} `;
  }
  const n = Math.min(hl, N);
  const onCurve = pts.filter((p) => p.x * p.y === n);
  const cols = Array.from({ length: N }, (_, i) => Math.floor(N / (i + 1)));
  const tauSum = pts.length;
  const r = Math.max(2, Math.min(5, s / 4));
  return (
    <Viz label="lattice points under the hyperbola xy = N">
      <Controls>
        <Stepper label="N" value={N} min={1} max={40} onChange={(v) => { setN(v); setHl(Math.min(hl, v)); }} />
        <Stepper label="n" value={n} min={1} max={N} onChange={setHl} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Lattice points with xy ≤ ${N}`} style={{ width: "100%", maxWidth: W }}>
        <line x1={X(0)} x2={X(N)} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity={0.5} />
        <line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(N)} stroke="currentColor" opacity={0.5} />
        <path d={curve} fill="none" stroke="currentColor" opacity={0.6} />
        {pts.map((p) => (
          <circle
            key={`${p.x},${p.y}`}
            cx={X(p.x)}
            cy={Y(p.y)}
            r={r}
            fill={p.x * p.y === n ? "var(--link)" : "currentColor"}
            opacity={p.x * p.y === n ? 1 : 0.45}
          />
        ))}
        <text x={X(N)} y={Y(0) + 16} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
          x
        </text>
        <text x={X(0) - 8} y={Y(N) + 4} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
          y
        </text>
      </svg>
      <p className="mono-line">
        by columns: {cols.join(" + ")} = {tauSum}
      </p>
      <Readout>
        {`Column x holds the points (x, 1), …, (x, [${N}/x]), so there are Σ [${N}/x] = ${tauSum} points. The highlighted points lie on xy = ${n}: they are the ${onCurve.length} factorizations ${onCurve.map((p) => `${p.x}·${p.y}`).join(", ")}, one for each divisor of ${n}, so counting along the hyperbolas gives τ(1) + … + τ(${N}) = ${tauSum}. On average τ(n) is about ln N: here ${(tauSum / N).toFixed(2)} against ln ${N} = ${Math.log(N).toFixed(2)}.`}
      </Readout>
    </Viz>
  );
}
