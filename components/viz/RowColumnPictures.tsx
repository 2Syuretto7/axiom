"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";
import { eqn, num } from "./linalg";

/** Strang 1.2: the same two equations seen as two lines (rows) and as a combination of two columns. */
export function RowColumnPictures() {
  const [m, setM] = useState([2, -1, 1, 1]);
  const [b, setB] = useState([1, 5]);
  const [a11, a12, a21, a22] = m;
  const set = (i: number) => (n: number) => setM(m.map((t, k) => (k === i ? n : t)));
  const D = a11 * a22 - a12 * a21;
  let sol: [number, number] | null = null;
  let verdict: string;
  if (D !== 0) {
    sol = [(b[0] * a22 - a12 * b[1]) / D, (a11 * b[1] - a21 * b[0]) / D];
    verdict = `One solution, x = ${num(sol[0])}, y = ${num(sol[1])}. Rows: the lines cross at that point. Columns: ${num(sol[0])} times column 1 plus ${num(sol[1])} times column 2 is b.`;
  } else {
    const zero = m.every((t) => t === 0);
    const consistent = zero ? b[0] === 0 && b[1] === 0 : a11 * b[1] - a21 * b[0] === 0 && a12 * b[1] - a22 * b[0] === 0;
    verdict = consistent
      ? "Singular, with infinitely many solutions. Rows: the two lines are the same line. Columns: both columns and b lie on one line through 0."
      : "Singular, with no solution. Rows: the lines are parallel (or an equation reads 0 = something). Columns: both columns lie on one line through 0, and b is off it.";
  }
  const line = (p: number, q: number, r: number, s: { x: (v: number) => number; y: (v: number) => number }) => {
    if (q !== 0) return { x1: s.x(-20), y1: s.y((r + 20 * p) / q), x2: s.x(20), y2: s.y((r - 20 * p) / q) };
    if (p !== 0) return { x1: s.x(r / p), y1: s.y(-20), x2: s.x(r / p), y2: s.y(20) };
    return null;
  };
  return (
    <Viz label="The row picture and the column picture">
      <p className="mono-line">
        {eqn([a11, a12], ["x", "y"])} = {num(b[0])} · {eqn([a21, a22], ["x", "y"])} = {num(b[1])}
      </p>
      <Controls>
        <Stepper label="a₁₁" value={a11} min={-5} max={5} onChange={set(0)} />
        <Stepper label="a₁₂" value={a12} min={-5} max={5} onChange={set(1)} />
        <Stepper label="b₁" value={b[0]} min={-6} max={6} onChange={(n) => setB([n, b[1]])} />
      </Controls>
      <Controls>
        <Stepper label="a₂₁" value={a21} min={-5} max={5} onChange={set(2)} />
        <Stepper label="a₂₂" value={a22} min={-5} max={5} onChange={set(3)} />
        <Stepper label="b₂" value={b[1]} min={-6} max={6} onChange={(n) => setB([b[0], n])} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <div style={{ flex: "1 1 260px", maxWidth: 340 }}>
          <p className="mono-line">rows: two lines</p>
          <Plot xmin={-7} xmax={7} ymin={-7} ymax={7} width={320} height={320} label="Row picture: the two lines of the equations.">
            {(s) => {
              const l1 = line(a11, a12, b[0], s);
              const l2 = line(a21, a22, b[1], s);
              return (
                <>
                  {l1 ? <line {...l1} stroke="var(--link)" strokeWidth={2} /> : null}
                  {l2 ? <line {...l2} stroke="var(--success)" strokeWidth={2} strokeDasharray={D === 0 ? "6 4" : undefined} /> : null}
                  {sol ? <circle cx={s.x(sol[0])} cy={s.y(sol[1])} r={5} fill="var(--error)" /> : null}
                </>
              );
            }}
          </Plot>
        </div>
        <div style={{ flex: "1 1 260px", maxWidth: 340 }}>
          <p className="mono-line">columns: x(col 1) + y(col 2) = b</p>
          <Plot xmin={-7} xmax={7} ymin={-7} ymax={7} width={320} height={320} label="Column picture: the columns, scaled by the solution, add to b.">
            {(s) => (
              <>
                {sol ? (
                  <>
                    <Arrow s={s} x0={0} y0={0} x1={sol[0] * a11} y1={sol[0] * a21} color="var(--link)" />
                    <Arrow s={s} x0={sol[0] * a11} y0={sol[0] * a21} x1={b[0]} y1={b[1]} color="var(--success)" />
                  </>
                ) : (
                  <line x1={s.x(-20 * (a11 || a12))} y1={s.y(-20 * (a21 || a22))} x2={s.x(20 * (a11 || a12))} y2={s.y(20 * (a21 || a22))} stroke="var(--link)" opacity={0.3} strokeWidth={6} />
                )}
                <Arrow s={s} x0={0} y0={0} x1={a11} y1={a21} color="currentColor" width={1.4} />
                <Arrow s={s} x0={0} y0={0} x1={a12} y1={a22} color="currentColor" width={1.4} />
                <Arrow s={s} x0={0} y0={0} x1={b[0]} y1={b[1]} color="var(--error)" width={2.6} />
              </>
            )}
          </Plot>
        </div>
      </div>
      <Readout>{`Left: the line of equation 1 (blue) and of equation 2 (green). Right: the columns (thin black), b (red), and the scaled columns placed tip to tail. ${verdict}`}</Readout>
    </Viz>
  );
}
