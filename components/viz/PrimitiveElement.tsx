"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const SIGNS: [number, number][] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const value = ([a, b]: [number, number], c: number) => a * Math.SQRT2 * (1 + c) + b * Math.sqrt(3) * c;

/** Theorem of the primitive element for α = √2, β = √2 + √3: the four conjugates of α + cβ against c. */
export function PrimitiveElement() {
  const [c, setC] = useState(1);
  const v = SIGNS.map((s) => value(s, c));
  const different = new Set(v.map((x) => x.toFixed(6))).size;
  // (x² − 2(1+c)² − 3c²)² = 24c²(1+c)²
  const A = 2 * (1 + c) ** 2 + 3 * c * c;
  const B = 24 * c * c * (1 + c) ** 2;
  const [p, q] = [-2 * A, A * A - B];
  return (
    <Viz label="most combinations are primitive">
      <Controls>
        <Stepper label="c" value={c} min={-3} max={2} step={0.5} onChange={setC} format={fmt} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-3.4} xmax={2.4} ymin={-8.5} ymax={8.5} width={460} height={340} label="the four conjugates of α + cβ as functions of c">
          {(s) => (
            <>
              {SIGNS.map((g, i) => (
                <line key={i} x1={s.x(-3.4)} y1={s.y(value(g, -3.4))} x2={s.x(2.4)} y2={s.y(value(g, 2.4))} stroke="currentColor" strokeOpacity={0.6} strokeWidth={1.4} />
              ))}
              <line x1={s.x(c)} y1={s.y(-8.5)} x2={s.x(c)} y2={s.y(8.5)} stroke="var(--link)" strokeDasharray="4 4" />
              {v.map((y, i) => (
                <circle key={i} cx={s.x(c)} cy={s.y(y)} r={5} fill={different < 4 ? "var(--error)" : "var(--link)"} />
              ))}
            </>
          )}
        </Plot>
      </div>
      <Readout>
        α + cβ = {fmt(1 + c)}√2 + {fmt(c)}√3 has {different} different conjugates: {[...new Set(v.map((x) => x.toFixed(3)))].join(", ")}.{" "}
        {different === 4
          ? `So it has degree 4 and generates ℚ(√2, √3). Its minimal polynomial is x⁴ − ${fmt(-p)}x² + ${fmt(q)}.`
          : c === 0
            ? "With c = 0 it is only √2, which generates a smaller field."
            : "With c = −1 the √2 cancels and −√3 is left, which generates a smaller field."}{" "}
        Only c = 0 and c = −1 are bad, for all rational c.
      </Readout>
    </Viz>
  );
}
