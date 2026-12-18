"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** 1³ + 2³ + … + n³ = (1 + 2 + … + n)²: each cube is an L-shaped band of the big square. */
export function CubesSquare() {
  const [n, setN] = useState(4);
  const T = (n * (n + 1)) / 2;
  const W = 300;
  const u = W / T;
  const bands = [];
  for (let k = 1; k <= n; k++) {
    const inner = ((k - 1) * k) / 2;
    const outer = (k * (k + 1)) / 2;
    // An L of width k around the square of side inner: area outer² − inner² = k³.
    bands.push(
      <path
        key={k}
        d={`M0 ${inner * u} L${inner * u} ${inner * u} L${inner * u} 0 L${outer * u} 0 L${outer * u} ${outer * u} L0 ${outer * u} Z`}
        fill={k === n ? "var(--link)" : "currentColor"}
        opacity={k === n ? 0.35 : 0.08 + (0.25 * k) / n}
        stroke="var(--canvas)"
        strokeWidth={1}
      />,
    );
  }
  let cubes = 0;
  for (let k = 1; k <= n; k++) cubes += k ** 3;
  return (
    <Viz label="sums of cubes">
      <Controls>
        <Stepper label="n" value={n} min={1} max={10} onChange={setN} />
      </Controls>
      <svg viewBox={`-2 -2 ${W + 4} ${W + 4}`} role="img" aria-label={`A square of side ${T} split into ${n} L-shaped bands; band k has area k cubed.`} style={{ width: "100%", maxWidth: 320 }}>
        {bands}
      </svg>
      <p className="mono-line">
        1³ + … + {n}³ = {cubes} · (1 + … + {n})² = {T}² = {T * T}
      </p>
      <Readout>
        {`The newest band, in colour, is an L of width ${n} wrapped round a square of side ${T - n}: its area is ${T}² − ${T - n}² = ${n}³. That is the inductive step drawn as a picture: adding n³ turns the square of the (n − 1)th triangular number into the square of the nth.`}
      </Readout>
    </Viz>
  );
}
