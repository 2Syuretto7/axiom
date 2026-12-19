"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const rad = (d: number) => (d * Math.PI) / 180;
// An "F", so that a reflection is visible.
const SHAPE: [number, number][] = [
  [0.4, 0.2],
  [0.7, 0.2],
  [0.7, 0.9],
  [1.4, 0.9],
  [1.4, 1.2],
  [0.7, 1.2],
  [0.7, 1.6],
  [1.6, 1.6],
  [1.6, 1.9],
  [0.4, 1.9],
];

/** Treil 5.6 and 6.5, Strang 5.5 (problem 45): a 2 by 2 orthogonal matrix is a rotation (det 1) or a reflection (det −1). Reflecting across the line at angle α and then across the line at angle β is the rotation through 2(β − α). */
export function TwoReflections() {
  const [al, setAl] = useState(0);
  const [be, setBe] = useState(30);
  const H = (t: number) => {
    const c = Math.cos(2 * rad(t));
    const s = Math.sin(2 * rad(t));
    return (p: [number, number]): [number, number] => [
      c * p[0] + s * p[1],
      s * p[0] - c * p[1],
    ];
  };
  const h1 = H(al);
  const h2 = H(be);
  const once = SHAPE.map(h1);
  const twice = once.map(h2);
  const ang = 2 * (be - al);
  const R = 2.5;
  const line = (t: number) => [
    Math.cos(rad(t)) * R * 1.5,
    Math.sin(rad(t)) * R * 1.5,
  ];
  const poly = (
    pts: [number, number][],
    s: { x: (v: number) => number; y: (v: number) => number },
  ) => pts.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  const c2 = Math.cos(rad(ang));
  const s2 = Math.sin(rad(ang));

  return (
    <Viz label="Two reflections make a rotation">
      <Controls>
        <Stepper
          label="first mirror at α"
          value={al}
          min={-90}
          max={90}
          step={15}
          onChange={setAl}
          format={(v) => `${fmt(v)}°`}
        />
        <Stepper
          label="second mirror at β"
          value={be}
          min={-90}
          max={90}
          step={15}
          onChange={setBe}
          format={(v) => `${fmt(v)}°`}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="the shape (grey), after the first reflection (dashed) and after both (blue)"
        >
          {(s) => (
            <>
              {[al, be].map((t, i) => {
                const [x, y] = line(t);
                return (
                  <line
                    key={i}
                    x1={s.x(-x)}
                    y1={s.y(-y)}
                    x2={s.x(x)}
                    y2={s.y(y)}
                    stroke={i === 0 ? "var(--error)" : "var(--success)"}
                    strokeWidth={2}
                  />
                );
              })}
              <polygon
                points={poly(SHAPE, s)}
                fill="currentColor"
                fillOpacity={0.15}
                stroke="currentColor"
                opacity={0.6}
              />
              <polygon
                points={poly(once, s)}
                fill="none"
                stroke="var(--error)"
                strokeDasharray="5 3"
              />
              <polygon
                points={poly(twice, s)}
                fill="var(--link)"
                fillOpacity={0.25}
                stroke="var(--link)"
                strokeWidth={2}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Reflection across the red line (det −1) turns the F over; reflection
        across the green line turns it back. The result is the rotation through
        2(β − α) = {fmt(ang)}°, with matrix [{fmt(c2)}, {fmt(-s2)}; {fmt(s2)},{" "}
        {fmt(c2)}] and det (−1)(−1) = 1. Only the angle between the mirrors
        matters: turn both mirrors together and the blue F does not move.
      </Readout>
    </Viz>
  );
}
