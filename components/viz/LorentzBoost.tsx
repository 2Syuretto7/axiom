"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Kind = "boost" | "rotation" | "flip";

/** Hoffman and Kunze 10.4 (groups preserving a bilinear form, pseudo-orthogonal groups, Example 8 on Lorentz transformations): the form f(v, w) = t₁t₂ − x₁x₂ on R² is preserved by the boosts [[cosh φ, sinh φ], [sinh φ, cosh φ]], which slide points along the hyperbolas t² − x² = c, and not by rotations, which preserve x² + t² instead. */
export function LorentzBoost() {
  const [kind, setKind] = useState<Kind>("boost");
  const [phi, setPhi] = useState(0.5);
  const R = 3.2;

  const ch = Math.cosh(phi);
  const sh = Math.sinh(phi);
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  // Matrix acting on column vectors (x, t).
  const M: number[][] =
    kind === "boost"
      ? [
          [ch, sh],
          [sh, ch],
        ]
      : kind === "rotation"
        ? [
            [c, -s],
            [s, c],
          ]
        : [
            [-ch, sh],
            [-sh, ch],
          ];
  const apply = (p: number[]) => [M[0][0] * p[0] + M[0][1] * p[1], M[1][0] * p[0] + M[1][1] * p[1]];
  const q = (p: number[]) => p[1] * p[1] - p[0] * p[0];

  const points = [
    [0, 1],
    [0.6, 1.5],
    [1, 0],
    [1.2, 0.5],
    [-0.5, 2],
  ];
  const colours = ["var(--link)", "var(--success)", "var(--error)", "currentColor", "var(--warning, #b7791f)"];

  // Level curves t² − x² = ±1, ±4 as parametrised hyperbola branches.
  const branch = (k: number, timeLike: boolean, sign: number) => {
    const pts: string[] = [];
    for (let u = -2.2; u <= 2.21; u += 0.05) {
      const a = Math.sqrt(k) * Math.cosh(u) * sign;
      const b = Math.sqrt(k) * Math.sinh(u);
      pts.push(timeLike ? `${b},${a}` : `${a},${b}`);
    }
    return pts;
  };

  // J = diag(−1, 1) in (x, t) coordinates; check MᵀJM.
  const MtJM = [
    [-M[0][0] * M[0][0] + M[1][0] * M[1][0], -M[0][0] * M[0][1] + M[1][0] * M[1][1]],
    [-M[0][1] * M[0][0] + M[1][1] * M[1][0], -M[0][1] * M[0][1] + M[1][1] * M[1][1]],
  ];
  const preserves =
    Math.abs(MtJM[0][0] + 1) < 1e-9 && Math.abs(MtJM[1][1] - 1) < 1e-9 && Math.abs(MtJM[0][1]) < 1e-9;
  const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];

  return (
    <Viz label="Linear maps preserving the form t² − x²">
      <Controls>
        <Choice
          label="map"
          value={kind}
          onChange={setKind}
          options={[
            { value: "boost", label: "boost" },
            { value: "rotation", label: "rotation" },
            { value: "flip", label: "boost with x ↦ −x" },
          ]}
        />
        <Stepper label="parameter φ" value={phi} min={-1.5} max={1.5} step={0.1} onChange={(v) => setPhi(Math.round(v * 10) / 10)} format={(v) => v.toFixed(1)} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label="hyperbolas t² − x² = constant, the light lines t = ±x, and five points with their images">
          {(sc) => {
            const poly = (pts: string[]) =>
              pts
                .map((p) => {
                  const [x, y] = p.split(",").map(Number);
                  return `${sc.x(x)},${sc.y(y)}`;
                })
                .join(" ");
            return (
              <>
                {[1, 4].flatMap((k) =>
                  [true, false].flatMap((tl) =>
                    [1, -1].map((sg) => (
                      <polyline key={`${k}${tl}${sg}`} points={poly(branch(k, tl, sg))} fill="none" stroke="currentColor" opacity={tl ? 0.35 : 0.2} strokeDasharray={tl ? undefined : "4 3"} />
                    )),
                  ),
                )}
                <line x1={sc.x(-R)} y1={sc.y(-R)} x2={sc.x(R)} y2={sc.y(R)} stroke="var(--error)" opacity={0.5} />
                <line x1={sc.x(-R)} y1={sc.y(R)} x2={sc.x(R)} y2={sc.y(-R)} stroke="var(--error)" opacity={0.5} />
                {points.map((p, i) => {
                  const w = apply(p);
                  return (
                    <g key={i}>
                      <line x1={sc.x(p[0])} y1={sc.y(p[1])} x2={sc.x(w[0])} y2={sc.y(w[1])} stroke={colours[i]} strokeDasharray="2 3" opacity={0.7} />
                      <circle cx={sc.x(p[0])} cy={sc.y(p[1])} r={4} fill="none" stroke={colours[i]} strokeWidth={1.6} />
                      <circle cx={sc.x(w[0])} cy={sc.y(w[1])} r={4.5} fill={colours[i]} />
                    </g>
                  );
                })}
              </>
            );
          }}
        </Plot>
      </div>
      <Readout>
        Horizontal axis x, vertical axis t. The map has matrix [[{fmt(M[0][0])}, {fmt(M[0][1])}], [{fmt(M[1][0])}, {fmt(M[1][1])}]] and determinant {fmt(det)}. Hollow circles are the points, filled circles their images. Values of q = t² − x² before and after:{" "}
        {points.map((p) => `${fmt(q(p))} → ${fmt(q(apply(p)))}`).join("; ")}.{" "}
        {preserves
          ? "Every value is unchanged: each point slides along its own hyperbola, and MᵀJM = J with J = diag(−1, 1). The light lines t = ±x are mapped to themselves."
          : "Some values change, so this map does not preserve the form (it preserves x² + t² instead). Here MᵀJM ≠ J."}
      </Readout>
    </Viz>
  );
}
