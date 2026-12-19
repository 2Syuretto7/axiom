"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { formSum, levelPaths } from "./conic";

const tol = 1e-9;

function surfaceName(ls: number[]): string {
  const p = ls.filter((l) => l > tol).length;
  const n = ls.filter((l) => l < -tol).length;
  const z = 3 - p - n;
  if (p === 3) return "an ellipsoid";
  if (p === 2 && n === 1) return "a hyperboloid of one sheet";
  if (p === 1 && n === 2) return "a hyperboloid of two sheets";
  if (p === 2 && z === 1) return "an elliptic cylinder";
  if (p === 1 && n === 1) return "a hyperbolic cylinder";
  if (p === 1 && z === 2) return "a pair of parallel planes";
  return "empty: no real point satisfies it";
}

/** Strang 6.2 (ellipsoids, problem 12 on the semidefinite cases), Lay 7.2: the surface λ₁y₁² + λ₂y₂² + λ₃y₃² = 1 in principal coordinates, seen through horizontal slices y₃ = h and the vertical slice y₂ = 0. */
export function QuadricSlices() {
  const [l1, setL1] = useState(1);
  const [l2, setL2] = useState(0.5);
  const [l3, setL3] = useState(-1);
  const [h, setH] = useState(0.5);
  const R = 2.5;
  const k = 1 - l3 * h * h;
  const name = surfaceName([l1, l2, l3]);
  const slice =
    levelPaths(l1, l2, k, [1, 0], { x: (v) => v, y: (v) => v }, R).length === 0
      ? "empty"
      : "drawn in blue";

  return (
    <Viz label="Quadric surfaces through their slices">
      <Controls>
        {(
          [
            ["λ₁", l1, setL1],
            ["λ₂", l2, setL2],
            ["λ₃", l3, setL3],
          ] as const
        ).map(([nm, v, set]) => (
          <Stepper
            key={nm}
            label={nm}
            value={v}
            min={-2}
            max={2}
            step={0.5}
            onChange={set}
            format={(x) => fmt(x)}
          />
        ))}
        <Stepper
          label="height h"
          value={h}
          min={-2}
          max={2}
          step={0.25}
          onChange={setH}
          format={(x) => fmt(x)}
        />
      </Controls>
      <p className="mono-line">
        {formSum(
          [
            [l1, "y₁²"],
            [l2, "y₂²"],
            [l3, "y₃²"],
          ],
          fmt,
        )}{" "}
        = 1 is {name}
      </p>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={260}
          height={260}
          label="side view: the slice y₂ = 0 in the (y₁, y₃) plane, with the height h marked"
        >
          {(s) => (
            <>
              {levelPaths(l1, l3, 1, [1, 0], s, R).map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                />
              ))}
              <line
                x1={s.x(-R)}
                x2={s.x(R)}
                y1={s.y(h)}
                y2={s.y(h)}
                stroke="var(--error)"
                strokeWidth={1.5}
              />
            </>
          )}
        </Plot>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={260}
          height={260}
          label="top view: the slice y₃ = h in the (y₁, y₂) plane"
        >
          {(s) =>
            levelPaths(l1, l2, k, [1, 0], s, R).map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
            ))
          }
        </Plot>
      </div>
      <Readout>
        Left: the side view, the curve{" "}
        {formSum(
          [
            [l1, "y₁²"],
            [l3, "y₃²"],
          ],
          fmt,
        )}{" "}
        = 1, cut by the red line y₃ = {fmt(h)}. Right: the slice at that height,{" "}
        {formSum(
          [
            [l1, "y₁²"],
            [l2, "y₂²"],
          ],
          fmt,
        )}{" "}
        = 1 − ({fmt(l3)})({fmt(h)})² = {fmt(k)}, {slice}. Move h to watch the
        slices grow, shrink, vanish or turn into hyperbolas.
      </Readout>
    </Viz>
  );
}
