"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const G = 32;

/** Near a stationary point, f(a + v) − f(a) ≈ ½(Av₁² + 2Bv₁v₂ + Cv₂²): the eigenvalues of the Hessian [[A, B], [B, C]] decide minimum, maximum or saddle. */
export function HessianClassify() {
  const [A, setA] = useState(2);
  const [B, setB] = useState(1);
  const [C, setC] = useState(-1);
  const q = (x: number, y: number) => A * x * x + 2 * B * x * y + C * y * y;
  const tr = A + C;
  const det = A * C - B * B;
  const disc = Math.sqrt(Math.max(0, ((A - C) / 2) ** 2 + B * B));
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;
  const kind = det > 0 ? (A > 0 ? "relative minimum" : "relative maximum") : det < 0 ? "saddle point" : "test fails (det = 0)";
  const top = Math.max(1e-9, ...[[1, 0], [0, 1], [1, 1], [1, -1]].map(([x, y]) => Math.abs(q(x, y))), Math.abs(l1), Math.abs(l2));
  const cells: { x: number; y: number; v: number }[] = [];
  for (let i = 0; i < G; i++)
    for (let j = 0; j < G; j++) {
      const x = -1 + (2 * (i + 0.5)) / G;
      const y = -1 + (2 * (j + 0.5)) / G;
      cells.push({ x, y, v: q(x, y) / top });
    }
  const w = 2 / G;
  // Eigenvector for l1.
  const ev: [number, number] = Math.abs(B) > 1e-12 ? [l1 - C, B] : A >= C ? [1, 0] : [0, 1];
  const n = Math.hypot(ev[0], ev[1]);
  const e1: [number, number] = [ev[0] / n, ev[1] / n];
  return (
    <Viz label="The Hessian at a stationary point">
      <Controls>
        <Stepper label="A = D₁₁f" value={A} min={-4} max={4} onChange={setA} />
        <Stepper label="B = D₁₂f" value={B} min={-4} max={4} onChange={setB} />
        <Stepper label="C = D₂₂f" value={C} min={-4} max={4} onChange={setC} />
      </Controls>
      <Plot xmin={-1} xmax={1} ymin={-1} ymax={1} width={340} height={340} label={`The quadratic form Ax² + 2Bxy + Cy² with A = ${A}, B = ${B}, C = ${C}; blue where positive, red where negative, with the two eigenvector directions.`}>
        {(s) => (
          <>
            {cells.map((c, k) => (
              <rect key={k} x={s.x(c.x - w / 2).toFixed(1)} y={s.y(c.y + w / 2).toFixed(1)} width={(s.x(w) - s.x(0) + 0.5).toFixed(1)} height={(s.x(w) - s.x(0) + 0.5).toFixed(1)} fill={c.v >= 0 ? "var(--link)" : "var(--error)"} opacity={(0.08 + 0.7 * Math.min(1, Math.abs(c.v))).toFixed(2)} />
            ))}
            <line x1={s.x(-e1[0]).toFixed(1)} y1={s.y(-e1[1]).toFixed(1)} x2={s.x(e1[0]).toFixed(1)} y2={s.y(e1[1]).toFixed(1)} stroke="currentColor" strokeWidth={2} />
            <line x1={s.x(e1[1]).toFixed(1)} y1={s.y(-e1[0]).toFixed(1)} x2={s.x(-e1[1]).toFixed(1)} y2={s.y(e1[0]).toFixed(1)} stroke="currentColor" strokeWidth={2} strokeDasharray="5 4" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        eigenvalues {fmt(l1, 4)} and {fmt(l2, 4)} · det = AC − B² = {det} · {kind}
      </p>
      <Readout>
        {det > 0
          ? `Both eigenvalues have the sign of A, so the form keeps one sign in every direction (solid line: eigenvalue ${fmt(l1, 3)}, dashed: ${fmt(l2, 3)}). With continuous second derivatives, f has a ${kind} at the stationary point.`
          : det < 0
            ? `The eigenvalues have opposite signs: f increases fastest away from a along one eigenvector and decreases along the other. Every neighbourhood contains points above and below f(a): a saddle point.`
            : `An eigenvalue is 0, so along that direction the quadratic term vanishes and higher-order terms decide. Compare x² + y⁴ (minimum) with x² − y⁴ (saddle): same Hessian.`}
      </Readout>
    </Viz>
  );
}
