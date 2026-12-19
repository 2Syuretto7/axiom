"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Lovász 14.2: the affine plane over the integers modulo a prime p. Lines are y = mx + c, and the verticals x = c. */
export function AffinePlane() {
  const [p, setP] = useState(5);
  const [slope, setSlope] = useState("1");
  const [c, setC] = useState(0);
  const vertical = slope === "v";
  const m = vertical ? 0 : Number(slope) % p;
  const cc = c % p;
  const label = (x: number, y: number) => (vertical ? x : (((y - m * x) % p) + p) % p);
  const cell = Math.min(44, 230 / p);
  const size = cell * p;
  const slopes = [...Array.from({ length: p }, (_, k) => ({ value: `${k}`, label: `slope ${k}` })), { value: "v", label: "vertical" }];
  const pts: [number, number][] = [];
  for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (label(x, y) === cc) pts.push([x, y]);
  return (
    <Viz label="An affine plane modulo p">
      <Controls>
        <Choice
          label="p"
          options={[2, 3, 5, 7].map((q) => ({ value: `${q}`, label: `${q}` }))}
          value={`${p}`}
          onChange={(v) => {
            setP(Number(v));
            setSlope("1");
            setC(0);
          }}
        />
        <Choice label="parallel class" options={slopes} value={vertical || Number(slope) < p ? slope : "1"} onChange={setSlope} />
        <Stepper label={vertical ? "x = c, c" : "intercept c"} value={cc} min={0} max={p - 1} onChange={setC} />
      </Controls>
      <svg viewBox={`-30 -10 ${size + 50} ${size + 40}`} style={{ width: "100%", maxWidth: 380, display: "block", margin: "0 auto" }} role="img" aria-label="grid of points of the affine plane, each labelled by the line of the chosen parallel class through it">
        {Array.from({ length: p }, (_, x) =>
          Array.from({ length: p }, (_, y) => {
            const on = label(x, y) === cc;
            const cx = x * cell + cell / 2;
            const cy = size - (y * cell + cell / 2);
            return (
              <g key={`${x}-${y}`}>
                <circle cx={cx} cy={cy} r={cell * 0.36} fill={on ? "var(--link)" : "var(--canvas)"} stroke="currentColor" strokeWidth={1.2} />
                <text x={cx} y={cy + 4} fontSize={Math.min(12, cell * 0.4)} textAnchor="middle" fill={on ? "var(--canvas)" : "currentColor"}>
                  {label(x, y)}
                </text>
              </g>
            );
          }),
        )}
        {Array.from({ length: p }, (_, k) => (
          <g key={k}>
            <text x={k * cell + cell / 2} y={size + 16} fontSize={11} textAnchor="middle" fill="currentColor">
              {k}
            </text>
            <text x={-12} y={size - (k * cell + cell / 2) + 4} fontSize={11} textAnchor="middle" fill="currentColor">
              {k}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {vertical ? `The line x = ${cc}` : `The line y = ${m}x + ${cc} (mod ${p})`} has the {p} points {pts.map(([x, y]) => `(${x}, ${y})`).join(", ")}. Each point shows which line of this parallel class it lies on. The plane has {p * p} points, {p + 1} parallel classes of {p} lines, and {p * p + p} lines in all.
      </Readout>
    </Viz>
  );
}
