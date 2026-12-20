"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Kind = "rotation" | "reflection";

/** Halmos 92 (the mean ergodic theorem, after F. Riesz): for an isometry U, the averages (1/n)(x + Ux + ⋯ + Uⁿ⁻¹x) converge to the orthogonal projection of x onto the fixed space {x : Ux = x}. For a rotation of R² by a nonzero angle that space is {0}; for a reflection it is the mirror line. */
export function ErgodicAverages() {
  const [kind, setKind] = useState<Kind>("rotation");
  const [deg, setDeg] = useState(50);
  const [n, setN] = useState(10);
  const th = (deg * Math.PI) / 180;
  const x0 = [1.6, 0.6];

  const U = (v: number[]) =>
    kind === "rotation"
      ? [Math.cos(th) * v[0] - Math.sin(th) * v[1], Math.sin(th) * v[0] + Math.cos(th) * v[1]]
      : [Math.cos(2 * th) * v[0] + Math.sin(2 * th) * v[1], Math.sin(2 * th) * v[0] - Math.cos(2 * th) * v[1]];

  const iterates: number[][] = [x0];
  for (let k = 1; k < n; k++) iterates.push(U(iterates[k - 1]));
  const averages: number[][] = [];
  let sx = 0;
  let sy = 0;
  iterates.forEach((v, k) => {
    sx += v[0];
    sy += v[1];
    averages.push([sx / (k + 1), sy / (k + 1)]);
  });
  const last = averages[averages.length - 1];
  const fixedRotation = kind === "rotation" && deg % 360 === 0;
  const mirror = [Math.cos(th), Math.sin(th)];
  const proj =
    kind === "rotation"
      ? fixedRotation
        ? x0
        : [0, 0]
      : [(x0[0] * mirror[0] + x0[1] * mirror[1]) * mirror[0], (x0[0] * mirror[0] + x0[1] * mirror[1]) * mirror[1]];
  const err = Math.hypot(last[0] - proj[0], last[1] - proj[1]);
  const R = 2.2;

  return (
    <Viz label="Ergodic averages of an isometry">
      <Controls>
        <Choice
          label="isometry"
          value={kind}
          onChange={setKind}
          options={[
            { value: "rotation", label: "rotation" },
            { value: "reflection", label: "reflection" },
          ]}
        />
        <Stepper label={kind === "rotation" ? "angle" : "mirror angle"} value={deg} min={0} max={180} step={5} onChange={setDeg} format={(d) => `${d}°`} />
        <Stepper label="n" value={n} min={1} max={80} onChange={setN} />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label="the iterates Uᵏx, the path of the averages and their limit">
          {(sc) => (
            <>
              {kind === "reflection" && (
                <line x1={sc.x(-R * mirror[0])} y1={sc.y(-R * mirror[1])} x2={sc.x(R * mirror[0])} y2={sc.y(R * mirror[1])} stroke="var(--success)" strokeDasharray="6 4" />
              )}
              {iterates.map((v, k) => (
                <circle key={`i${k}`} cx={sc.x(v[0])} cy={sc.y(v[1])} r={3} fill="currentColor" opacity={0.35} />
              ))}
              <polyline points={averages.map((a) => `${sc.x(a[0])},${sc.y(a[1])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
              <Arrow s={sc} x0={0} y0={0} x1={x0[0]} y1={x0[1]} color="currentColor" width={2} />
              <circle cx={sc.x(last[0])} cy={sc.y(last[1])} r={5} fill="var(--link)" />
              <circle cx={sc.x(proj[0])} cy={sc.y(proj[1])} r={6} fill="none" stroke="var(--error)" strokeWidth={2} />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Grey dots: x, Ux, …, U<sup>{n - 1}</sup>x. Blue path: the averages V<sub>k</sub>x = (x + Ux + ⋯ + U<sup>k−1</sup>x)/k for k = 1, …, {n}, ending at the blue dot ({fmt(last[0])}, {fmt(last[1])}). Red circle: the projection of x onto the fixed space {kind === "rotation" ? (fixedRotation ? "(all of R², since the rotation is the identity)" : "{0} of the rotation") : "of the reflection, the mirror line (green)"}. Distance from V<sub>{n}</sub>x to it: {fmt(err)}. For x = y − Uy in the range of I − U, Riesz’s estimate gives ‖V<sub>n</sub>x‖ ≤ 2‖y‖/n.
      </Readout>
    </Viz>
  );
}
