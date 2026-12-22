"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const m = (n: number) => String(n).replace("-", "−");
const elem = (a: number, b: number, D: number) => (b === 0 ? m(a) : `${a === 0 ? (b < 0 ? "−" : "") : `${m(a)} ${b < 0 ? "−" : "+"} `}${Math.abs(b) === 1 ? "" : Math.abs(b)}√${D < 0 ? `(${m(D)})` : D}`);

/** Multiplication by a + b√D on the plane of ℚ(√D): the unit square goes to a parallelogram of area |N|. */
export function NormArea() {
  const [D, setD] = useState(2);
  const [a, setA] = useState(3);
  const [b, setB] = useState(1);
  const N = a * a - D * b * b;
  return (
    <Viz label="the norm as an area">
      <Controls>
        <Stepper label="D" value={D} min={-5} max={7} onChange={setD} format={m} />
        <Stepper label="a" value={a} min={-4} max={4} onChange={setA} format={m} />
        <Stepper label="b" value={b} min={-2} max={2} onChange={setB} format={m} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <Plot xmin={-15} xmax={15} ymin={-7} ymax={7} width={520} height={270} label="unit square and its image">
          {(s) => {
            const at = (x: number, y: number) => `${s.x(x)},${s.y(y)}`;
            return (
              <>
                <polygon points={[at(0, 0), at(1, 0), at(1, 1), at(0, 1)].join(" ")} fill="var(--link)" fillOpacity={0.35} stroke="var(--link)" />
                <polygon points={[at(0, 0), at(a, b), at(a + D * b, b + a), at(D * b, a)].join(" ")} fill="var(--error)" fillOpacity={0.18} stroke="var(--error)" strokeWidth={1.6} />
                <circle cx={s.x(a)} cy={s.y(b)} r={4} fill="var(--error)" />
                <circle cx={s.x(D * b)} cy={s.y(a)} r={4} fill="var(--success)" />
              </>
            );
          }}
        </Plot>
      </div>
      <Readout>
        α = {elem(a, b, D)}. The matrix of multiplication by α has the columns ({m(a)}, {m(b)}), the red point α · 1, and ({m(D * b)}, {m(a)}), the green point α√D. Its determinant is N(α) = {m(a)}² − ({m(D)}) · {m(b)}² = {m(N)}, so the parallelogram has the area {Math.abs(N)}. Its
        trace is Tr(α) = {m(2 * a)}. {D === 1 || D === 4 || D === 0 ? "Here D is a square, so this is no quadratic field, and the norm can be 0 for α ≠ 0." : N < 0 ? "The norm is negative: the orientation is reversed." : ""} Horizontal: coordinate at 1, vertical: coordinate at √D.
      </Readout>
    </Viz>
  );
}
