"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const abs = (a: C) => Math.hypot(a[0], a[1]);
// Coefficients from the constant term up.
const P: Record<string, { name: string; c: C[] }> = {
  a: { name: "z² + 1", c: [[1, 0], [0, 0], [1, 0]] },
  b: { name: "z³ − 2z + 2", c: [[2, 0], [-2, 0], [0, 0], [1, 0]] },
  c: { name: "z⁴ + z + 1", c: [[1, 0], [1, 0], [0, 0], [0, 0], [1, 0]] },
};
const evalP = (c: C[], z: C): C => c.reduceRight<C>((acc, k) => add(mul(acc, z), k), [0, 0]);
const G = 36;
const L = 2;

/** The fundamental theorem of algebra: |p(z)| has a minimum, and at a point where p(z) ≠ 0 there is always a direction in which |p| decreases, so the minimum is a zero. */
export function ModulusLandscape() {
  const [key, setKey] = useState("b");
  const { name, c } = P[key];
  const cell = (2 * L) / G;
  const vals: number[] = [];
  let best = Infinity;
  let bz: C = [0, 0];
  for (let i = 0; i < G; i++)
    for (let j = 0; j < G; j++) {
      const z: C = [-L + (i + 0.5) * cell, -L + (j + 0.5) * cell];
      const v = abs(evalP(c, z));
      vals.push(v);
      if (v < best) {
        best = v;
        bz = z;
      }
    }
  // Refine the grid minimum by a few steps of a crude descent.
  let z = bz;
  let h = cell;
  for (let k = 0; k < 60; k++) {
    let moved = false;
    for (const d of [[h, 0], [-h, 0], [0, h], [0, -h]] as C[]) {
      const w = add(z, d);
      if (abs(evalP(c, w)) < abs(evalP(c, z))) {
        z = w;
        moved = true;
      }
    }
    if (!moved) h /= 2;
  }
  const colour = (v: number) => Math.max(0.04, Math.min(0.9, 1 - Math.log10(1 + v) / 1.3));
  return (
    <Viz label="Where |p(z)| is smallest">
      <Controls>
        <Choice label="p" value={key} onChange={setKey} options={Object.keys(P).map((k) => ({ value: k, label: P[k].name }))} />
      </Controls>
      <Plot xmin={-L} xmax={L} ymin={-L} ymax={L} width={360} height={360} label={`A map of |p(z)| for p(z) = ${name} on the square |Re z|, |Im z| ≤ 2; darker means smaller. One zero is marked.`}>
        {(s) => (
          <>
            {vals.map((v, k) => {
              const i = Math.floor(k / G);
              const j = k % G;
              const x0 = -L + i * cell;
              const y0 = -L + (j + 1) * cell;
              return <rect key={k} x={s.x(x0).toFixed(1)} y={s.y(y0).toFixed(1)} width={(s.x(x0 + cell) - s.x(x0) + 0.5).toFixed(1)} height={(s.y(y0 - cell) - s.y(y0) + 0.5).toFixed(1)} fill="var(--link)" opacity={colour(v).toFixed(2)} />;
            })}
            <circle cx={s.x(z[0])} cy={s.y(z[1])} r={6} fill="none" stroke="var(--success)" strokeWidth={2.5} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        smallest |p| found at z ≈ {fmt(z[0], 4)} {z[1] < 0 ? "−" : "+"} {fmt(Math.abs(z[1]), 4)}i, where |p(z)| = {abs(evalP(c, z)).toExponential(2)}
      </p>
      <Readout>
        {`Far from 0, |p(z)| is huge because the leading term wins, so |p| has a minimum in some large disc. At a point z₀ with p(z₀) ≠ 0, write p(z₀ + h) = p(z₀) + b·hᵐ + (higher powers). Choosing h small with b·hᵐ pointing opposite to p(z₀) makes |p| smaller. So the minimum cannot be at such a point: it is a zero. Each dark well in the picture is one of the ${c.length - 1} zeros.`}
      </Readout>
    </Viz>
  );
}
