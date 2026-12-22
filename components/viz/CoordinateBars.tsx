"use client";

import { useState } from "react";
import { Handle, Label, Seg, Stage } from "./geo";
import { Readout, Viz } from "./parts";
import { fmt } from "./plot";

/** The distance from 0 to y in the uniform metric and in the metric D, and a box round 0. */
export function CoordinateBars() {
  const [y, setY] = useState<number[]>([0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.9, 0.9, 0.9]);
  const rho = Math.max(...y.map((v) => Math.min(1, Math.abs(v))));
  const terms = y.map((v, i) => Math.min(1, Math.abs(v)) / (i + 1));
  const D = Math.max(...terms);
  const out = y.findIndex((v, i) => Math.abs(v) >= 1 / (i + 1));
  return (
    <Viz label="three ways to be near 0">
      <Stage xmin={0.3} xmax={10.7} ymin={-0.4} ymax={3.4} width={600} label="Ten coordinates of y as bars, which can be moved">
        {(s) => (
          <>
            <Seg a={{ x: 0.3, y: 0 }} b={{ x: 10.7, y: 0 }} s={s} width={1} />
            {y.map((_, i) => (
              <g key={i}>
                <rect x={s.x(i + 0.7)} width={0.6 * s.k} y={s.y(3 / (i + 1))} height={(3 / (i + 1)) * s.k} fill="var(--success)" fillOpacity={0.16} />
                <rect x={s.x(i + 0.85)} width={0.3 * s.k} y={s.y(3 * terms[i])} height={3 * terms[i] * s.k} fill="var(--error)" fillOpacity={0.55} />
                <Label p={{ x: i + 1, y: -0.3 }} s={s}>{i + 1}</Label>
              </g>
            ))}
            {y.map((v, i) => <Seg key={i} a={{ x: i + 1, y: 0 }} b={{ x: i + 1, y: 3 * v }} s={s} cls="tone-a" width={2} />)}
            {y.map((v, i) => <Handle key={i} p={{ x: i + 1, y: 3 * v }} s={s} name="" r={5} onMove={(p) => setY(y.map((o, j) => (j === i ? Math.round((p.y / 3) * 20) / 20 : o)))} constrain={(p) => ({ x: i + 1, y: Math.max(0, Math.min(3, p.y)) })} step={0.3} />)}
          </>
        )}
      </Stage>
      <Readout>Uniform distance: {fmt(rho, 2)}, the largest bar. D = {fmt(D, 3)}, the largest red bar, where coordinate i counts only 1/i. The box with sides (−1/i, 1/i), shaded green, {out < 0 ? "contains y." : `does not contain y: coordinate ${out + 1} sticks out.`} Move a late coordinate up and down: D hardly notices.</Readout>
    </Viz>
  );
}
