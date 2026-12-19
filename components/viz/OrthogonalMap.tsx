"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";

type Kind = "rot" | "ref" | "shear" | "stretch";
const KINDS: Record<Kind, string> = {
  rot: "rotation",
  ref: "reflection",
  shear: "shear (not orthogonal)",
  stretch: "stretch (not orthogonal)",
};

const sgn = (n: number) => (n < 0 ? `−${-n}` : String(n));

function matrix(kind: Kind, deg: number): number[][] {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  if (kind === "rot")
    return [
      [c, -s],
      [s, c],
    ];
  if (kind === "ref") {
    // Reflection across the line at angle t: 2uuᵀ − I with u = (cos t, sin t).
    const c2 = Math.cos(2 * t);
    const s2 = Math.sin(2 * t);
    return [
      [c2, s2],
      [s2, -c2],
    ];
  }
  if (kind === "shear")
    return [
      [1, 1],
      [0, 1],
    ];
  return [
    [1.5, 0],
    [0, 0.5],
  ];
}

/** Strang 3.4, Lay 6.2 (theorem 7), Treil 5.6: an orthogonal matrix keeps lengths and angles, because QᵀQ = I. */
export function OrthogonalMap() {
  const [kind, setKind] = useState<Kind>("rot");
  const [deg, setDeg] = useState(30);
  const [x, setX] = useState([3, 1]);
  const [y, setY] = useState([1, 2]);
  const Q = matrix(kind, deg);
  const mul = (v: number[]) => [
    Q[0][0] * v[0] + Q[0][1] * v[1],
    Q[1][0] * v[0] + Q[1][1] * v[1],
  ];
  const Qx = mul(x);
  const Qy = mul(y);
  const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1];
  const len = (u: number[]) => Math.hypot(u[0], u[1]);
  const QtQ = [
    [
      dot([Q[0][0], Q[1][0]], [Q[0][0], Q[1][0]]),
      dot([Q[0][0], Q[1][0]], [Q[0][1], Q[1][1]]),
    ],
    [
      dot([Q[0][0], Q[1][0]], [Q[0][1], Q[1][1]]),
      dot([Q[0][1], Q[1][1]], [Q[0][1], Q[1][1]]),
    ],
  ];
  const f = (n: number) => fmt(Math.abs(n) < 5e-10 ? 0 : n, 3);
  const orth = kind === "rot" || kind === "ref";
  const R = 5;
  const square = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];

  return (
    <Viz label="What an orthogonal matrix does to lengths and angles">
      <Controls>
        <Choice
          label="matrix"
          value={kind}
          onChange={setKind}
          options={(Object.keys(KINDS) as Kind[]).map((k) => ({
            value: k,
            label: KINDS[k],
          }))}
        />
        {orth && (
          <Stepper
            label={kind === "rot" ? "angle θ" : "mirror line at"}
            value={deg}
            min={-180}
            max={180}
            step={15}
            onChange={setDeg}
            format={(v) => `${sgn(v)}°`}
          />
        )}
      </Controls>
      <Controls>
        <Stepper
          label="x₁"
          value={x[0]}
          min={-4}
          max={4}
          onChange={(v) => setX([v, x[1]])}
          format={sgn}
        />
        <Stepper
          label="x₂"
          value={x[1]}
          min={-4}
          max={4}
          onChange={(v) => setX([x[0], v])}
          format={sgn}
        />
        <Stepper
          label="y₁"
          value={y[0]}
          min={-4}
          max={4}
          onChange={(v) => setY([v, y[1]])}
          format={sgn}
        />
        <Stepper
          label="y₂"
          value={y[1]}
          min={-4}
          max={4}
          onChange={(v) => setY([y[0], v])}
          format={sgn}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={400}
          height={400}
          label="x and y, and their images Qx and Qy"
        >
          {(s) => (
            <>
              {kind === "ref" && (
                <line
                  x1={s.x(-R * 2 * Math.cos((deg * Math.PI) / 180))}
                  y1={s.y(-R * 2 * Math.sin((deg * Math.PI) / 180))}
                  x2={s.x(R * 2 * Math.cos((deg * Math.PI) / 180))}
                  y2={s.y(R * 2 * Math.sin((deg * Math.PI) / 180))}
                  stroke="currentColor"
                  strokeDasharray="6 4"
                  opacity={0.5}
                />
              )}
              <polygon
                points={square
                  .map((p) => `${s.x(p[0])},${s.y(p[1])}`)
                  .join(" ")}
                fill="currentColor"
                opacity={0.08}
              />
              <polygon
                points={square
                  .map((p) => mul(p))
                  .map((p) => `${s.x(p[0])},${s.y(p[1])}`)
                  .join(" ")}
                fill="var(--success)"
                opacity={0.25}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={x[0]}
                y1={x[1]}
                color="var(--link)"
                width={2}
                dash="5 4"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={y[0]}
                y1={y[1]}
                color="var(--error)"
                width={2}
                dash="5 4"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Qx[0]}
                y1={Qx[1]}
                color="var(--link)"
                width={3}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={Qy[0]}
                y1={Qy[1]}
                color="var(--error)"
                width={3}
              />
            </>
          )}
        </Plot>
      </div>
      <p style={{ textAlign: "center", fontSize: 14 }}>
        dashed: x (blue) and y (red) · solid: Qx and Qy · green: the image of
        the unit square
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        Q = [{f(Q[0][0])} {f(Q[0][1])}; {f(Q[1][0])} {f(Q[1][1])}] · QᵀQ = [
        {f(QtQ[0][0])} {f(QtQ[0][1])}; {f(QtQ[1][0])} {f(QtQ[1][1])}]
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        ‖x‖ = {f(len(x))}, ‖Qx‖ = {f(len(Qx))} · ‖y‖ = {f(len(y))}, ‖Qy‖ ={" "}
        {f(len(Qy))} · xᵀy = {f(dot(x, y))}, (Qx)ᵀ(Qy) = {f(dot(Qx, Qy))}
      </p>
      <Readout>
        {orth
          ? "QᵀQ = I, so every length and every inner product survives: the square stays a unit square, and the angle between x and y is unchanged. A reflection reverses the order of the corners, a rotation does not."
          : "QᵀQ is not the identity, so lengths change and the square is distorted. Only matrices with orthonormal columns keep every length."}
      </Readout>
    </Viz>
  );
}
