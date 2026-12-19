"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type V3 = [number, number, number];
type M3 = [V3, V3, V3];
const rad = (d: number) => (d * Math.PI) / 180;
const apply = (M: M3, v: V3): V3 =>
  [0, 1, 2].map((i) => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]) as V3;

/** Treil 6.5 (theorems 5.1 and 5.2), Strang 5.6: in three dimensions an orthogonal matrix with det 1 is a rotation through φ about an axis, and its trace is 1 + 2 cos φ. With det −1 it is such a rotation followed by the reflection in the plane perpendicular to the axis. */
export function RotationAxis3D() {
  const [az, setAz] = useState(45);
  const [el, setEl] = useState(35);
  const [phi, setPhi] = useState(60);
  const [kind, setKind] = useState<"rot" | "refl">("rot");
  const n: V3 = [
    Math.cos(rad(el)) * Math.cos(rad(az)),
    Math.cos(rad(el)) * Math.sin(rad(az)),
    Math.sin(rad(el)),
  ];
  const c = Math.cos(rad(phi));
  const s = Math.sin(rad(phi));
  // Rodrigues: Q = cI + s[n]x + (1 − c)nnᵀ.
  const K: M3 = [
    [0, -n[2], n[1]],
    [n[2], 0, -n[0]],
    [-n[1], n[0], 0],
  ];
  let Q = [0, 1, 2].map((i) =>
    [0, 1, 2].map(
      (j) => (i === j ? c : 0) + s * K[i][j] + (1 - c) * n[i] * n[j],
    ),
  ) as M3;
  if (kind === "refl") {
    const H = [0, 1, 2].map((i) =>
      [0, 1, 2].map((j) => (i === j ? 1 : 0) - 2 * n[i] * n[j]),
    ) as M3;
    Q = [0, 1, 2].map((i) =>
      [0, 1, 2].map(
        (j) => H[i][0] * Q[0][j] + H[i][1] * Q[1][j] + H[i][2] * Q[2][j],
      ),
    ) as M3;
  }
  const det =
    Q[0][0] * (Q[1][1] * Q[2][2] - Q[1][2] * Q[2][1]) -
    Q[0][1] * (Q[1][0] * Q[2][2] - Q[1][2] * Q[2][0]) +
    Q[0][2] * (Q[1][0] * Q[2][1] - Q[1][1] * Q[2][0]);
  const tr = Q[0][0] + Q[1][1] + Q[2][2];
  // Fixed oblique view.
  const va = rad(30);
  const ve = rad(20);
  const P = (v: V3): [number, number] => [
    -Math.sin(va) * v[0] + Math.cos(va) * v[1],
    -Math.sin(ve) * Math.cos(va) * v[0] -
      Math.sin(ve) * Math.sin(va) * v[1] +
      Math.cos(ve) * v[2],
  ];
  const corners: V3[] = [];
  for (const x of [-0.5, 0.5])
    for (const y of [-0.5, 0.5])
      for (const z of [-0.5, 0.5]) corners.push([x + 0.5, y + 0.5, z + 0.5]);
  const edges: [number, number][] = [];
  for (let i = 0; i < 8; i++)
    for (let j = i + 1; j < 8; j++)
      if ([0, 1, 2].filter((k) => corners[i][k] !== corners[j][k]).length === 1)
        edges.push([i, j]);
  const img = corners.map((v) => apply(Q, v));
  const cols = ["var(--error)", "var(--success)", "var(--link)"];
  const E: V3[] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const R = 2;

  return (
    <Viz label="Every rotation of space turns about an axis">
      <Controls>
        <Stepper
          label="axis direction"
          value={az}
          min={0}
          max={345}
          step={15}
          onChange={setAz}
          format={(v) => `${fmt(v)}°`}
        />
        <Stepper
          label="axis tilt"
          value={el}
          min={-90}
          max={90}
          step={15}
          onChange={setEl}
          format={(v) => `${fmt(v)}°`}
        />
        <Stepper
          label="angle φ"
          value={phi}
          min={-180}
          max={180}
          step={15}
          onChange={setPhi}
          format={(v) => `${fmt(v)}°`}
        />
      </Controls>
      <Controls>
        <Choice
          label="kind"
          value={kind}
          onChange={setKind}
          options={[
            { value: "rot", label: "rotation (det 1)" },
            {
              value: "refl",
              label:
                "rotation, then reflection in the perpendicular plane (det −1)",
            },
          ]}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={360}
          height={360}
          label="the unit cube and the basis vectors, before (faint) and after Q, with the axis"
        >
          {(sc) => {
            const L = (
              a: V3,
              b: V3,
              stroke: string,
              w: number,
              op: number,
              dash?: string,
              key?: number,
            ) => {
              const p = P(a);
              const q = P(b);
              return (
                <line
                  key={key}
                  x1={sc.x(p[0])}
                  y1={sc.y(p[1])}
                  x2={sc.x(q[0])}
                  y2={sc.y(q[1])}
                  stroke={stroke}
                  strokeWidth={w}
                  opacity={op}
                  strokeDasharray={dash}
                />
              );
            };
            return (
              <>
                {L(
                  [-2 * n[0], -2 * n[1], -2 * n[2]],
                  [2 * n[0], 2 * n[1], 2 * n[2]],
                  "currentColor",
                  2,
                  0.8,
                  "6 4",
                )}
                {edges.map(([i, j], k) =>
                  L(
                    corners[i],
                    corners[j],
                    "currentColor",
                    1,
                    0.2,
                    undefined,
                    k,
                  ),
                )}
                {edges.map(([i, j], k) =>
                  L(
                    img[i],
                    img[j],
                    "var(--link)",
                    1.5,
                    0.6,
                    undefined,
                    100 + k,
                  ),
                )}
                {E.map((e, i) => {
                  const p = P(e);
                  return (
                    <Arrow
                      key={i}
                      s={sc}
                      x0={0}
                      y0={0}
                      x1={p[0]}
                      y1={p[1]}
                      color={cols[i]}
                      width={1}
                      dash="3 3"
                    />
                  );
                })}
                {E.map((e, i) => {
                  const p = P(apply(Q, e));
                  return (
                    <Arrow
                      key={10 + i}
                      s={sc}
                      x0={0}
                      y0={0}
                      x1={p[0]}
                      y1={p[1]}
                      color={cols[i]}
                      width={2.5}
                    />
                  );
                })}
              </>
            );
          }}
        </Plot>
      </div>
      <p className="mono-line">
        Q = [{Q.map((r) => r.map((v) => fmt(v, 2)).join(", ")).join("; ")}]
      </p>
      <Readout>
        Axis n = ({fmt(n[0], 2)}, {fmt(n[1], 2)}, {fmt(n[2], 2)}), det Q ={" "}
        {fmt(det)}, trace = {fmt(tr)}.{" "}
        {kind === "rot"
          ? `For a rotation the trace is 1 + 2 cos φ = ${fmt(1 + 2 * c)}, and the eigenvalues are 1 (the axis) and e^(±iφ). Red, green and blue mark Qe1, Qe2, Qe3; they keep their right-handed order.`
          : `Now the axis is reversed, Qn = −n, and the trace is −1 + 2 cos φ = ${fmt(-1 + 2 * c)}. The eigenvalues are −1 and e^(±iφ). The images of e1, e2, e3 have the opposite handedness, which no rotation can produce.`}
      </Readout>
    </Viz>
  );
}
