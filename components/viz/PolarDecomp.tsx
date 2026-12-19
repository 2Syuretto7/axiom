"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { svd2, type V2 } from "./svd";

type Stage = "x" | "S" | "QS";

/** Strang 6.3 (polar decomposition A = QS, application to deformations), Treil 6.3 (modulus of an operator): first the stretch S = VΣVᵀ along perpendicular axes, then the rotation Q = UVᵀ. */
export function PolarDecomp() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(3);
  const [d, setD] = useState(-1);
  const [stage, setStage] = useState<Stage>("QS");
  const { s1, s2, v1, v2, u1, u2 } = svd2(a, b, c, d);
  // S = s1 v1 v1ᵀ + s2 v2 v2ᵀ, Q = u1 v1ᵀ + u2 v2ᵀ.
  const S = [
    [
      s1 * v1[0] * v1[0] + s2 * v2[0] * v2[0],
      s1 * v1[0] * v1[1] + s2 * v2[0] * v2[1],
    ],
    [
      s1 * v1[1] * v1[0] + s2 * v2[1] * v2[0],
      s1 * v1[1] * v1[1] + s2 * v2[1] * v2[1],
    ],
  ];
  const Q = [
    [u1[0] * v1[0] + u2[0] * v2[0], u1[0] * v1[1] + u2[0] * v2[1]],
    [u1[1] * v1[0] + u2[1] * v2[0], u1[1] * v1[1] + u2[1] * v2[1]],
  ];
  const mul = (M: number[][], x: V2): V2 => [
    M[0][0] * x[0] + M[0][1] * x[1],
    M[1][0] * x[0] + M[1][1] * x[1],
  ];
  const map = (x: V2): V2 =>
    stage === "x" ? x : stage === "S" ? mul(S, x) : mul(Q, mul(S, x));
  const square: V2[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ];
  const img = square.map(map);
  const e1 = map([1, 0]);
  const detQ = Q[0][0] * Q[1][1] - Q[0][1] * Q[1][0];
  const angle = (Math.atan2(Q[1][0], Q[0][0]) * 180) / Math.PI;
  const R = Math.max(2, s1 * 1.5 + 0.3);
  const singular = s2 < 1e-9;

  return (
    <Viz label="A = QS: stretch, then rotate">
      <Controls>
        {(
          [
            ["a", a, setA],
            ["b", b, setB],
            ["c", c, setC],
            ["d", d, setD],
          ] as const
        ).map(([nm, v, set]) => (
          <Stepper
            key={nm}
            label={nm}
            value={v}
            min={-3}
            max={3}
            step={0.5}
            onChange={set}
            format={(x) => fmt(x)}
          />
        ))}
        <Choice
          label="stage"
          options={[
            { value: "x", label: "unit square" },
            { value: "S", label: "after S" },
            { value: "QS", label: "after Q: A" },
          ]}
          value={stage}
          onChange={(v) => setStage(v as Stage)}
        />
      </Controls>
      <p className="mono-line">
        S = [{fmt(S[0][0])}, {fmt(S[0][1])}; {fmt(S[1][0])}, {fmt(S[1][1])}], Q
        = [{fmt(Q[0][0])}, {fmt(Q[0][1])}; {fmt(Q[1][0])}, {fmt(Q[1][1])}]
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label="the unit square and its image, with the principal stretching axes of S dashed"
        >
          {(s) => (
            <>
              {[v1, v2].map((v, i) => (
                <line
                  key={i}
                  x1={s.x(-2 * R * v[0])}
                  y1={s.y(-2 * R * v[1])}
                  x2={s.x(2 * R * v[0])}
                  y2={s.y(2 * R * v[1])}
                  stroke="currentColor"
                  strokeDasharray="5 3"
                  opacity={0.5}
                />
              ))}
              <polygon
                points={img.map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ")}
                fill="var(--link)"
                fillOpacity={0.2}
                stroke="var(--link)"
                strokeWidth={2}
              />
              <line
                x1={s.x(img[0][0])}
                y1={s.y(img[0][1])}
                x2={s.x(e1[0])}
                y2={s.y(e1[1])}
                stroke="var(--error)"
                strokeWidth={3}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        S is symmetric with eigenvalues σ₁ = {fmt(s1)} and σ₂ = {fmt(s2)} along
        the dashed axes: it stretches without turning. Q is{" "}
        {detQ > 0 ? `a rotation by ${fmt(angle, 1)}°` : "a reflection"}: it
        turns without stretching. The red edge is the image of the first side of
        the square.{" "}
        {singular
          ? "Here σ₂ = 0, A is singular, S flattens the square, and Q is not unique."
          : "S² = AᵀA, so S is the positive definite square root of AᵀA, and Q = AS⁻¹."}
      </Readout>
    </Viz>
  );
}
