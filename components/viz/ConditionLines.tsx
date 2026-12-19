"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { svd2 } from "./svd";

type Eps = "0.5" | "0.1" | "0.02";

/** Strang 7.2 (matrix norm and condition number, example 1, equations 7 and 8): nearly parallel lines make Ax = b sensitive; the amplification of a relative change in b is at most c = σ₁/σ₂. */
export function ConditionLines() {
  const [e, setE] = useState<Eps>("0.1");
  const [deg, setDeg] = useState(120);
  const eps = Number(e);
  const size = 0.02;
  // A = [1 1; 1 1 + ε], b = (2, 2), x = (2, 0)
  const det = eps;
  const th = (deg * Math.PI) / 180;
  const db: [number, number] = [size * Math.cos(th), size * Math.sin(th)];
  // A⁻¹ = (1/ε)[1 + ε, −1; −1, 1]
  const dx: [number, number] = [
    ((1 + eps) * db[0] - db[1]) / det,
    (-db[0] + db[1]) / det,
  ];
  const x: [number, number] = [2, 0];
  const nb = Math.hypot(2, 2);
  const nx = 2;
  const relB = size / nb;
  const relX = Math.hypot(dx[0], dx[1]) / nx;
  const { s1, s2 } = svd2(1, 1, 1, 1 + eps);
  const c = s1 / s2;
  const line = (
    s: { x: (v: number) => number; y: (v: number) => number },
    p: number,
    q: number,
    r: number,
    color: string,
    w: number,
    dash?: string,
  ) => {
    // p x₁ + q x₂ = r, drawn for x₁ from −6 to 10
    const y1 = (r - p * -6) / q;
    const y2 = (r - p * 10) / q;
    return (
      <line
        x1={s.x(-6)}
        y1={s.y(y1)}
        x2={s.x(10)}
        y2={s.y(y2)}
        stroke={color}
        strokeWidth={w}
        strokeDasharray={dash}
      />
    );
  };

  return (
    <Viz label="Nearly parallel lines and the condition number">
      <Controls>
        <Choice
          label="ε"
          options={[
            { value: "0.5", label: "ε = 0.5" },
            { value: "0.1", label: "ε = 0.1" },
            { value: "0.02", label: "ε = 0.02" },
          ]}
          value={e}
          onChange={(v) => setE(v as Eps)}
        />
        <Stepper
          label="direction of δb"
          value={deg}
          min={0}
          max={345}
          step={15}
          onChange={setDeg}
          format={(v) => `${v}°`}
        />
      </Controls>
      <p className="mono-line">
        x₁ + x₂ = 2, x₁ + (1 + ε)x₂ = 2, so x = (2, 0); then b changes by δb of
        length 0.02
      </p>
      <Plot
        xmin={-2}
        xmax={6}
        ymin={-4}
        ymax={4}
        width={380}
        height={380}
        label="the two lines before and after the change in b, and the two crossing points"
      >
        {(s) => (
          <>
            {line(s, 1, 1, 2, "currentColor", 1.5, "5 4")}
            {line(s, 1, 1 + eps, 2, "currentColor", 1.5, "5 4")}
            {line(s, 1, 1, 2 + db[0], "var(--link)", 2)}
            {line(s, 1, 1 + eps, 2 + db[1], "var(--success)", 2)}
            <circle cx={s.x(x[0])} cy={s.y(x[1])} r={5} fill="currentColor" />
            <circle
              cx={s.x(x[0] + dx[0])}
              cy={s.y(x[1] + dx[1])}
              r={5}
              fill="var(--error)"
            />
          </>
        )}
      </Plot>
      <Readout>
        The relative change in b is ‖δb‖/‖b‖ = {fmt(relB, 4)}. The solution
        moves from (2, 0) to ({fmt(x[0] + dx[0], 3)}, {fmt(x[1] + dx[1], 3)})
        (red), a relative change ‖δx‖/‖x‖ = {fmt(relX, 4)}: amplified{" "}
        {fmt(relX / relB, 1)} times. The condition number is c = σ₁/σ₂ ={" "}
        {fmt(c, 1)}, the most any δb can be amplified. The worst directions for
        δb are near (1, −1), at 135° and 315°: they push the two lines apart in
        opposite ways, and the crossing point slides a long way. Directions near
        (1, 1) shift both lines together and barely move the crossing. Smaller ε
        means more nearly parallel lines and a larger c.
      </Readout>
    </Viz>
  );
}
