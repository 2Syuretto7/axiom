"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type P = [number, number];
const A: P = [1, 1];
const B: P = [9, 1];
const C: P = [3, 7];

/** Signed area of the triangle (p, q, r): positive when p, q, r turn anticlockwise. */
const area = (p: P, q: P, r: P) =>
  0.5 * ((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1]));

/** Lay 8.2 (barycentric coordinates, theorem 6, their interpretation as ratios of areas, the sign pattern outside the triangle, exercise 15): p = r a + s b + t c with r + s + t = 1. */
export function BarycentricCoords() {
  const [px, setPx] = useState(3);
  const [py, setPy] = useState(3);
  const p: P = [px, py];
  const T = area(A, B, C);
  const r = area(p, B, C) / T;
  const s = area(A, p, C) / T;
  const t = area(A, B, p) / T;
  const sgn = (x: number) => (Math.abs(x) < 1e-12 ? "0" : x > 0 ? "+" : "−");
  const inside = r >= -1e-12 && s >= -1e-12 && t >= -1e-12;
  const ext = (u: P, v: P) => {
    const d: P = [v[0] - u[0], v[1] - u[1]];
    return [
      [u[0] - 5 * d[0], u[1] - 5 * d[1]],
      [u[0] + 6 * d[0], u[1] + 6 * d[1]],
    ] as [P, P];
  };
  const poly = (
    pts: P[],
    s: { x: (v: number) => number; y: (v: number) => number },
  ) => pts.map((q) => `${s.x(q[0])},${s.y(q[1])}`).join(" ");

  return (
    <Viz label="Barycentric coordinates in a triangle">
      <p className="mono-line">a = (1, 1), b = (9, 1), c = (3, 7)</p>
      <Controls>
        <Stepper
          label="p₁"
          value={px}
          min={-2}
          max={12}
          step={0.5}
          onChange={setPx}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="p₂"
          value={py}
          min={-2}
          max={10}
          step={0.5}
          onChange={setPy}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-2}
        xmax={12}
        ymin={-2}
        ymax={10}
        width={420}
        height={360}
        label="the triangle abc, the point p, and the three triangles that p makes with the sides"
      >
        {(s) => (
          <>
            {(
              [
                [A, B],
                [B, C],
                [C, A],
              ] as [P, P][]
            ).map(([u, v], i) => {
              const [e0, e1] = ext(u, v);
              return (
                <line
                  key={i}
                  x1={s.x(e0[0])}
                  y1={s.y(e0[1])}
                  x2={s.x(e1[0])}
                  y2={s.y(e1[1])}
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  opacity={0.35}
                />
              );
            })}
            <polygon
              points={poly([p, B, C], s)}
              fill="var(--error)"
              fillOpacity={0.15}
              stroke="var(--error)"
            />
            <polygon
              points={poly([A, p, C], s)}
              fill="var(--success)"
              fillOpacity={0.15}
              stroke="var(--success)"
            />
            <polygon
              points={poly([A, B, p], s)}
              fill="var(--link)"
              fillOpacity={0.15}
              stroke="var(--link)"
            />
            <polygon
              points={poly([A, B, C], s)}
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
            />
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={5} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>
        p = ({fmt(px, 1)}, {fmt(py, 1)}) = {fmt(r, 3)}a + {fmt(s, 3)}b +{" "}
        {fmt(t, 3)}c, and the weights add to {fmt(r + s + t, 3)}. Each weight is
        the signed area of a small triangle divided by the area of abc (
        {fmt(T, 1)}): r from pbc (red), s from apc (green), t from abp (blue).
        Sign pattern ({sgn(r)}, {sgn(s)}, {sgn(t)}):{" "}
        {inside
          ? "all weights are nonnegative, so p is in the triangle, a convex combination of its corners."
          : "a negative weight means p is on the far side of the line through the other two corners."}
      </Readout>
    </Viz>
  );
}
