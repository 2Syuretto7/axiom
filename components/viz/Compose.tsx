"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

type M = boolean[][];
const A = [1, 2, 3];
const B = [4, 5, 6];
const C = [7, 8, 9];
const fromPairs = (pairs: [number, number][], rows: number[], cols: number[]): M =>
  rows.map((r) => cols.map((c) => pairs.some(([x, y]) => x === r && y === c)));

function Grid({ m, rows, cols, name, onToggle }: { m: M; rows: number[]; cols: number[]; name: string; onToggle?: (i: number, j: number) => void }) {
  return (
    <table className="q-grid cmp-grid">
      <caption>{name}</caption>
      <thead>
        <tr>
          <th scope="col" />
          {cols.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={r}>
            <th scope="row">{r}</th>
            {cols.map((c, j) => (
              <td key={c}>
                {onToggle ? (
                  <button type="button" className="q-cell cmp-cell" aria-pressed={m[i][j]} aria-label={`(${r}, ${c}) ${m[i][j] ? "in" : "not in"} ${name}`} onClick={() => onToggle(i, j)}>
                    {m[i][j] ? "in" : ""}
                  </button>
                ) : (
                  <span className={`q-cell cmp-cell cmp-fixed${m[i][j] ? " cmp-on" : ""}`} aria-label={`(${r}, ${c}) ${m[i][j] ? "in" : "not in"} ${name}`}>
                    {m[i][j] ? "in" : ""}
                  </span>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Two relations R from A to B and S from B to C, and their composition S ∘ R from A to C, with the witnesses b. */
export function Compose() {
  const [R, setR] = useState<M>(fromPairs([[1, 4], [1, 5], [2, 5], [3, 6]], A, B));
  const [S, setS] = useState<M>(fromPairs([[4, 8], [5, 7], [5, 9]], B, C));
  const flip = (m: M, i: number, j: number) => m.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v)));
  const SR: M = A.map((_, i) => C.map((_, k) => B.some((_, j) => R[i][j] && S[j][k])));
  const witnesses = A.flatMap((a, i) =>
    C.flatMap((c, k) => {
      const bs = B.filter((_, j) => R[i][j] && S[j][k]);
      return bs.length ? [`(${a}, ${c}) via ${bs.join(" and ")}`] : [];
    }),
  );
  const W = 360;
  const H = 200;
  const colX = [50, 180, 310];
  const rowY = (i: number) => 50 + i * 55;
  return (
    <Viz>
      <div className="cmp-grids">
        <Grid m={R} rows={A} cols={B} name="R, from A to B" onToggle={(i, j) => setR(flip(R, i, j))} />
        <Grid m={S} rows={B} cols={C} name="S, from B to C" onToggle={(i, j) => setS(flip(S, i, j))} />
        <Grid m={SR} rows={A} cols={C} name="S ∘ R, from A to C" />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Arrow diagram: R from A to B, then S from B to C" style={{ width: "100%", maxWidth: W }}>
        <defs>
          <marker id="cmp-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
          </marker>
        </defs>
        {["A", "B", "C"].map((n, k) => (
          <text key={n} x={colX[k]} y={18} textAnchor="middle" className="geo-small">
            {n}
          </text>
        ))}
        {A.map((_, i) =>
          B.map((_, j) =>
            R[i][j] ? <line key={`r${i}${j}`} x1={colX[0] + 12} y1={rowY(i)} x2={colX[1] - 14} y2={rowY(j)} stroke="var(--link)" strokeWidth={1.8} markerEnd="url(#cmp-head)" /> : null,
          ),
        )}
        {B.map((_, j) =>
          C.map((_, k) =>
            S[j][k] ? <line key={`s${j}${k}`} x1={colX[1] + 12} y1={rowY(j)} x2={colX[2] - 14} y2={rowY(k)} stroke="var(--link)" strokeWidth={1.8} markerEnd="url(#cmp-head)" /> : null,
          ),
        )}
        {[A, B, C].map((set, k) =>
          set.map((v, i) => (
            <g key={`${k}${v}`}>
              <circle cx={colX[k]} cy={rowY(i)} r={11} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} />
              <text x={colX[k]} y={rowY(i) + 4} textAnchor="middle" className="geo-small">
                {v}
              </text>
            </g>
          )),
        )}
      </svg>
      <Readout>
        {witnesses.length
          ? `S ∘ R = {${A.flatMap((a, i) => C.filter((_, k) => SR[i][k]).map((c) => `(${a}, ${c})`)).join(", ")}}. Each pair needs a stepping stone b in B: ${witnesses.join("; ")}.`
          : "S ∘ R = ∅: no arrow of R ends where an arrow of S starts."}{" "}
        Tap the squares of R and S to change them.
      </Readout>
    </Viz>
  );
}
