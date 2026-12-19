"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { Arrow } from "./VectorSum";

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** Treil 3.1–3.2, Lay 3.3, Strang 4.1: the determinant of a 2 by 2 matrix is the signed area of the parallelogram on its columns. */
export function ParallelogramArea() {
  const [a, setA] = useState(3);
  const [c, setC] = useState(1);
  const [b, setB] = useState(1);
  const [d, setD] = useState(2);
  const [k, setK] = useState(0);
  // Column 2 after adding k times column 1.
  const b2 = b + k * a;
  const d2 = d + k * c;
  const det = a * d2 - b2 * c;
  const R = Math.max(
    5,
    ...[a, c, b2, d2, a + b2, c + d2].map((v) => Math.abs(v) + 1),
  );
  const fill =
    det > 0 ? "var(--link)" : det < 0 ? "var(--error)" : "currentColor";

  return (
    <Viz label="The determinant as a signed area">
      <Controls>
        <Stepper
          label="a"
          value={a}
          min={-4}
          max={4}
          onChange={setA}
          format={sgn}
        />
        <Stepper
          label="c"
          value={c}
          min={-4}
          max={4}
          onChange={setC}
          format={sgn}
        />
        <Stepper
          label="b"
          value={b}
          min={-4}
          max={4}
          onChange={setB}
          format={sgn}
        />
        <Stepper
          label="d"
          value={d}
          min={-4}
          max={4}
          onChange={setD}
          format={sgn}
        />
      </Controls>
      <Controls>
        <Stepper
          label="add k × column 1 to column 2, k"
          value={k}
          min={-3}
          max={3}
          onChange={setK}
          format={sgn}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="the parallelogram on the two columns"
        >
          {(s) => (
            <>
              {k !== 0 && (
                <polygon
                  points={[
                    [0, 0],
                    [a, c],
                    [a + b, c + d],
                    [b, d],
                  ]
                    .map(([x, y]) => `${s.x(x)},${s.y(y)}`)
                    .join(" ")}
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  opacity={0.5}
                />
              )}
              <polygon
                points={[
                  [0, 0],
                  [a, c],
                  [a + b2, c + d2],
                  [b2, d2],
                ]
                  .map(([x, y]) => `${s.x(x)},${s.y(y)}`)
                  .join(" ")}
                fill={fill}
                opacity={0.22}
                stroke={fill}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={a}
                y1={c}
                color="var(--link)"
                width={3}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={b2}
                y1={d2}
                color="var(--success)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        blue: column 1 = (a, c) · green: column 2
        {k !== 0 ? " after the shear" : ""} · dashed: the parallelogram before
        the shear
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        det [{sgn(a)} {sgn(b2)}; {sgn(c)} {sgn(d2)}] = ({sgn(a)})({sgn(d2)}) − (
        {sgn(b2)})({sgn(c)}) = {sgn(det)} · area = {Math.abs(det)}
      </p>
      <Readout>
        {det === 0
          ? "The columns lie on one line, the parallelogram is flat, and the determinant is zero: the matrix is not invertible."
          : `${det > 0 ? "Positive: turning from column 1 to column 2 is anticlockwise, the same orientation as from e₁ to e₂." : "Negative: turning from column 1 to column 2 is clockwise, so the orientation is reversed."} Adding a multiple of column 1 to column 2 slides the parallelogram along column 1; base and height stay the same, and so does the determinant.`}
      </Readout>
    </Viz>
  );
}
