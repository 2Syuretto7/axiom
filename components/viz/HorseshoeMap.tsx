"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const D = 1 / 3;

/** The intervals of [0, 1] that stay in [0, δ] ∪ [1 − δ, 1] for n steps of g(t) = t/δ, (1 − t)/δ. */
function forward(n: number): [number, number][] {
  let iv: [number, number][] = [[0, 1]];
  for (let k = 0; k < n; k++) {
    const next: [number, number][] = [];
    for (const [a, b] of iv) {
      next.push([D * a, D * b]);
      next.push([1 - D * b, 1 - D * a]);
    }
    iv = next;
  }
  return iv;
}

/** Hirsch, Smale and Devaney section 16.2: a linear model of Smale's horseshoe on the unit square, with δ = 1/3. The horizontal strips H0 (bottom) and H1 (top) of height δ are mapped onto the vertical strips V0 (left) and V1 (right) of width δ, H1 with a fold. Points whose forward orbits stay in the square for n steps form 2ⁿ horizontal strips, points whose backward orbits do form 2ⁿ vertical strips, and the invariant set Λ is the product of two Cantor sets, on which F is conjugate to the two-sided shift. */
export function HorseshoeMap({ view = "both" }: Record<string, string>) {
  const [n, setN] = useState(1);
  const [v, setV] = useState(["forward", "backward", "both"].includes(view) ? view : "both");
  const iv = forward(n);
  const showH = v !== "backward";
  const showV = v !== "forward";
  const labels: { x: number; y: number; t: string }[] = [];
  if (n === 1 && v === "both")
    for (const j of [0, 1]) for (const k of [0, 1]) labels.push({ x: j ? 1 - D / 2 : D / 2, y: k ? 1 - D / 2 : D / 2, t: `${j}·${k}` });
  return (
    <Viz label="Smale's horseshoe">
      <Controls>
        <Choice
          label="Which points"
          value={v}
          options={[
            { value: "forward", label: "Forward orbit stays" },
            { value: "backward", label: "Backward orbit stays" },
            { value: "both", label: "Both" },
          ]}
          onChange={setV}
        />
        <Stepper label="steps" value={n} min={1} max={5} onChange={setN} />
      </Controls>
      <Plot xmin={-0.05} xmax={1.05} ymin={-0.05} ymax={1.05} width={400} height={400} label={`Points of the square whose orbits stay in it for ${n} steps.`}>
        {(s) => (
          <g>
            <rect x={s.x(0)} y={s.y(1)} width={s.x(1) - s.x(0)} height={s.y(0) - s.y(1)} fill="none" stroke="var(--ink)" strokeWidth={1} />
            {showH && iv.map(([a, b], i) => <rect key={`h${i}`} x={s.x(0)} y={s.y(b)} width={s.x(1) - s.x(0)} height={Math.max(0.6, s.y(a) - s.y(b))} fill="var(--link)" opacity={v === "both" ? 0.35 : 0.6} />)}
            {showV && iv.map(([a, b], i) => <rect key={`v${i}`} x={s.x(a)} y={s.y(1)} width={Math.max(0.6, s.x(b) - s.x(a))} height={s.y(0) - s.y(1)} fill="var(--error)" opacity={v === "both" ? 0.35 : 0.6} />)}
            {labels.map((l) => (
              <text key={l.t} x={s.x(l.x)} y={s.y(l.y) + 4} textAnchor="middle" fontSize={13} fill="var(--ink)">
                {l.t}
              </text>
            ))}
          </g>
        )}
      </Plot>
      <Readout>
        {v === "forward" && `The ${iv.length} horizontal strips of height ${n === 1 ? "1/3" : `1/3^${n}`} whose points stay in the square for the next ${n} step${n > 1 ? "s" : ""}. Their limit Λ+ is a Cantor set of horizontal segments.`}
        {v === "backward" && `The ${iv.length} vertical strips of width ${n === 1 ? "1/3" : `1/3^${n}`} of points that came from inside the square for the last ${n} step${n > 1 ? "s" : ""}, F^${n}(S) ∩ S. Their limit Λ− is a Cantor set of vertical segments.`}
        {v === "both" && `The ${iv.length * iv.length} small squares where the strips cross. Each is labelled by a block of itinerary of length ${2 * n}, and as the number of steps grows they shrink to the points of Λ, a product of two Cantor sets, on which F acts as the two-sided shift.${n === 1 ? " The label j·k means the point was in H_j one step ago and is in H_k now." : ""}`}
      </Readout>
    </Viz>
  );
}
