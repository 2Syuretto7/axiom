"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { matvec, num } from "./linalg";

// Lay 2.6, example 1: manufacturing, agriculture, services.
const C = [
  [0.5, 0.4, 0.2],
  [0.2, 0.3, 0.1],
  [0.1, 0.1, 0.3],
];
const NAMES = ["Manufacturing", "Agriculture", "Services"];

function solve3(A: number[][], b: number[]): number[] {
  const M = A.map((r, i) => [...r, b[i]]);
  for (let j = 0; j < 3; j++) {
    for (let i = j + 1; i < 3; i++) {
      const l = M[i][j] / M[j][j];
      for (let c = j; c < 4; c++) M[i][c] -= l * M[j][c];
    }
  }
  const x = [0, 0, 0];
  for (let i = 2; i >= 0; i--) {
    let s = M[i][3];
    for (let c = i + 1; c < 3; c++) s -= M[i][c] * x[c];
    x[i] = s / M[i][i];
  }
  return x;
}

/** Lay 2.6: x = d + Cd + C²d + … solves the production equation x = Cx + d. */
export function LeontiefRounds() {
  const [d1, setD1] = useState(50);
  const [d2, setD2] = useState(30);
  const [d3, setD3] = useState(20);
  const [m, setM] = useState(0);
  const d = [d1, d2, d3];
  const IC = C.map((r, i) => r.map((x, j) => (i === j ? 1 : 0) - x));
  const x = solve3(IC, d);
  let term = d;
  let sum = d.slice();
  for (let r = 1; r <= m; r++) {
    term = matvec(C, term);
    sum = sum.map((s, i) => s + term[i]);
  }
  const top = Math.max(...x, 1) * 1.1;
  const W = 480;
  const H = 230;
  const bw = 90;
  return (
    <Viz label="Rounds of demand: x = d + Cd + C²d + …">
      <Controls>
        <Stepper label="final demand, manufacturing" value={d1} min={0} max={100} step={10} onChange={setD1} />
      </Controls>
      <Controls>
        <Stepper label="agriculture" value={d2} min={0} max={100} step={10} onChange={setD2} />
        <Stepper label="services" value={d3} min={0} max={100} step={10} onChange={setD3} />
      </Controls>
      <Controls>
        <Stepper label="rounds m" value={m} min={0} max={30} onChange={setM} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Production after m rounds (bars) against the exact production (dashed lines)" style={{ width: "100%", maxWidth: W }}>
        <line x1={20} x2={W - 20} y1={H - 30} y2={H - 30} stroke="currentColor" opacity={0.55} />
        {NAMES.map((name, i) => {
          const cx = 80 + i * 150;
          const hBar = (sum[i] / top) * (H - 60);
          const hX = (x[i] / top) * (H - 60);
          return (
            <g key={name}>
              <rect x={cx - bw / 2} y={H - 30 - hBar} width={bw} height={hBar} fill="var(--link)" fillOpacity={0.35} stroke="var(--link)" />
              <line x1={cx - bw / 2 - 8} x2={cx + bw / 2 + 8} y1={H - 30 - hX} y2={H - 30 - hX} stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" />
              <text x={cx} y={H - 12} fontSize={12} textAnchor="middle" fill="currentColor">
                {name}
              </text>
              <text x={cx} y={H - 36 - hBar} fontSize={12} textAnchor="middle" fill="currentColor">
                {num(sum[i], 1)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mono-line">
        after {m} round{m === 1 ? "" : "s"}: ({sum.map((s) => num(s, 1)).join(", ")}) · exact x = (I − C)⁻¹d = ({x.map((s) => num(s, 1)).join(", ")})
      </p>
      <Readout>
        {m === 0
          ? "Round 0: the sectors produce just the final demand d. But producing d uses up inputs Cd, which must also be produced. Add rounds."
          : `Each round adds the inputs needed for the previous round, Cᵐd. The columns of C add up to less than 1, so each round is smaller than the last and the total settles on the exact production x, the dashed line. ${m >= 20 ? "By now the bars and the lines agree to a fraction of a unit: I + C + C² + … + Cᵐ is close to (I − C)⁻¹." : ""}`}
      </Readout>
    </Viz>
  );
}
