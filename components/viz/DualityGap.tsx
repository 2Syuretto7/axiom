"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Strang 8.3 (weak duality 8E, optimality 8F, complementary slackness 8G): any feasible diet costs at least any feasible income, and the two meet exactly at the optimum. */
export function DualityGap() {
  const [x1, setX1] = useState(4);
  const [x2, setX2] = useState(1);
  const [y1, setY1] = useState(0.2);
  const [y2, setY2] = useState(0.1);
  // primal: minimise x1 + 4x2 with 2x1 + x2 ≥ 6, 5x1 + 3x2 ≥ 7; dual: maximise 6y1 + 7y2 with 2y1 + 5y2 ≤ 1, y1 + 3y2 ≤ 4
  const p1 = 2 * x1 + x2;
  const p2 = 5 * x1 + 3 * x2;
  const d1 = 2 * y1 + 5 * y2;
  const d2 = y1 + 3 * y2;
  const pf = p1 >= 6 - 1e-9 && p2 >= 7 - 1e-9;
  const df = d1 <= 1 + 1e-9 && d2 <= 4 + 1e-9;
  const cx = x1 + 4 * x2;
  const yb = 6 * y1 + 7 * y2;
  const tight = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  const slackOK =
    (tight(p1, 6) || y1 === 0) &&
    (tight(p2, 7) || y2 === 0) &&
    (tight(d1, 1) || x1 === 0) &&
    (tight(d2, 4) || x2 === 0);

  return (
    <Viz label="Weak duality and the duality gap">
      <Controls>
        <Stepper
          label="x₁"
          value={x1}
          min={0}
          max={6}
          step={0.5}
          onChange={setX1}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="x₂"
          value={x2}
          min={0}
          max={6}
          step={0.5}
          onChange={setX2}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Controls>
        <Stepper
          label="y₁"
          value={y1}
          min={0}
          max={1}
          step={0.05}
          onChange={setY1}
          format={(v) => fmt(v, 2)}
        />
        <Stepper
          label="y₂"
          value={y2}
          min={0}
          max={1}
          step={0.05}
          onChange={setY2}
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>primal: minimise x₁ + 4x₂</th>
            <th>dual: maximise 6y₁ + 7y₂</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              2x₁ + x₂ = {fmt(p1, 2)} ≥ 6 {p1 >= 6 - 1e-9 ? "✓" : "✗"}
            </td>
            <td>
              2y₁ + 5y₂ = {fmt(d1, 2)} ≤ 1 {d1 <= 1 + 1e-9 ? "✓" : "✗"}
            </td>
          </tr>
          <tr>
            <td>
              5x₁ + 3x₂ = {fmt(p2, 2)} ≥ 7 {p2 >= 7 - 1e-9 ? "✓" : "✗"}
            </td>
            <td>
              y₁ + 3y₂ = {fmt(d2, 2)} ≤ 4 {d2 <= 4 + 1e-9 ? "✓" : "✗"}
            </td>
          </tr>
          <tr>
            <td>cost cx = {fmt(cx, 2)}</td>
            <td>income yb = {fmt(yb, 2)}</td>
          </tr>
        </tbody>
      </table>
      <Readout>
        {!pf || !df ? (
          <>
            {!pf && "The diet x is not feasible. "}
            {!df && "The prices y are not feasible. "}
            Weak duality only compares feasible points.
          </>
        ) : tight(cx, yb) ? (
          <>
            Both are feasible and cx = yb = {fmt(cx, 2)}: no gap, so both are
            optimal.
            {slackOK
              ? " Complementary slackness holds: every loose constraint has a zero partner."
              : ""}
          </>
        ) : (
          <>
            Both are feasible, and yb = {fmt(yb, 2)} ≤ cx = {fmt(cx, 2)}, as
            weak duality promises. The gap {fmt(cx - yb, 2)} bounds how far each
            is from optimal. Try to close it.
          </>
        )}
      </Readout>
    </Viz>
  );
}
