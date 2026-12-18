"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V3 = [number, number, number];
type Key = "sq" | "rot" | "mix";
const A: V3 = [0.5, 0.2, 0.3];
const FIELDS: Record<Key, { name: string; F: (p: V3) => V3; div: (p: V3) => number }> = {
  sq: { name: "(x², y², z²)", F: (p) => [p[0] * p[0], p[1] * p[1], p[2] * p[2]], div: (p) => 2 * (p[0] + p[1] + p[2]) },
  rot: { name: "(−y, x, 0)", F: (p) => [-p[1], p[0], 0], div: () => 0 },
  mix: { name: "(x eʸ, z, sin z)", F: (p) => [p[0] * Math.exp(p[1]), p[2], Math.sin(p[2])], div: (p) => Math.exp(p[1]) + Math.cos(p[2]) },
};

/** Divergence as outward flux per unit volume through a shrinking cube centred at a = (0.5, 0.2, 0.3). */
export function DivBox() {
  const [key, setKey] = useState<Key>("mix");
  const [t100, setT100] = useState(40);
  const t = t100 / 100;
  const { F, div } = FIELDS[key];
  const G = [-0.861136, -0.339981, 0.339981, 0.861136];
  const W = [0.347855, 0.652145, 0.652145, 0.347855];
  let flux = 0;
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1])
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const p: V3 = [...A];
          p[axis] += side * t;
          const o = [0, 1, 2].filter((k) => k !== axis);
          p[o[0]] += G[i] * t;
          p[o[1]] += G[j] * t;
          flux += side * F(p)[axis] * W[i] * W[j] * t * t;
        }
  const vol = 8 * t * t * t;
  const arrows: { x: number; y: number; dx: number; dy: number }[] = [];
  for (let i = 0; i <= 8; i++)
    for (let j = 0; j <= 8; j++) {
      const x = -0.3 + 0.2 * i;
      const y = -0.6 + 0.2 * j;
      const v = F([x, y, A[2]]);
      const m = Math.hypot(v[0], v[1]) || 1;
      const len = 0.08 * Math.min(1, m);
      arrows.push({ x, y, dx: (v[0] / m) * len, dy: (v[1] / m) * len });
    }
  return (
    <Viz label="Divergence as flux per unit volume">
      <Controls>
        <Choice<Key> label="F" value={key} onChange={setKey} options={(Object.keys(FIELDS) as Key[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Stepper label="half-edge t" value={t100} min={1} max={60} onChange={setT100} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={-0.4} xmax={1.4} ymin={-0.7} ymax={1.1} width={320} height={320} label={`The field F = ${FIELDS[key].name} in the plane z = 0.3, with the cross-section of a cube of half-edge ${fmt(t, 2)} centred at (0.5, 0.2, 0.3).`}>
        {(s) => (
          <>
            {arrows.map((q, k) => (
              <line key={k} x1={s.x(q.x).toFixed(1)} y1={s.y(q.y).toFixed(1)} x2={s.x(q.x + q.dx).toFixed(1)} y2={s.y(q.y + q.dy).toFixed(1)} stroke="currentColor" opacity={0.55} />
            ))}
            {arrows.map((q, k) => (
              <circle key={`h${k}`} cx={s.x(q.x + q.dx).toFixed(1)} cy={s.y(q.y + q.dy).toFixed(1)} r={1.6} fill="currentColor" opacity={0.7} />
            ))}
            <rect x={s.x(A[0] - t)} y={s.y(A[1] + t)} width={s.x(A[0] + t) - s.x(A[0] - t)} height={s.y(A[1] - t) - s.y(A[1] + t)} fill="var(--link)" opacity={0.12} stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(A[0])} cy={s.y(A[1])} r={3} fill="var(--error)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        outward flux {fmt(flux, 5)} · volume {fmt(vol, 5)} · flux ÷ volume {fmt(flux / vol, 5)} · div F(a) {fmt(div(A), 5)}
      </p>
      <Readout>
        {key === "rot"
          ? "The field circulates but has no sources: whatever enters each cube leaves it, so the flux is 0 at every size, and so is the divergence."
          : `Each pair of opposite faces contributes about (difference of a component across the cube) × (face area), which is a partial derivative times the volume. As the cube shrinks the ratio tends to ∂P/∂x + ∂Q/∂y + ∂R/∂z at a.`}
      </Readout>
    </Viz>
  );
}
