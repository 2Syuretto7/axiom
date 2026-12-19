"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { svd2, type V2 } from "./svd";

type Stage = "0" | "1" | "2" | "3";

/** Strang 6.3, Lay 7.4, Treil 6.4 (image of the unit ball): A = UΣVᵀ as rotate, stretch, rotate, followed one factor at a time on the unit circle. */
export function SvdCircle() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [c, setC] = useState(0);
  const [d, setD] = useState(1.5);
  const [stage, setStage] = useState<Stage>("3");
  const { s1, s2, v1, v2, u1, u2 } = svd2(a, b, c, d);
  // Vᵀx, then Σ, then U.
  const Vt = (x: V2): V2 => [
    v1[0] * x[0] + v1[1] * x[1],
    v2[0] * x[0] + v2[1] * x[1],
  ];
  const S = (y: V2): V2 => [s1 * y[0], s2 * y[1]];
  const U = (z: V2): V2 => [
    u1[0] * z[0] + u2[0] * z[1],
    u1[1] * z[0] + u2[1] * z[1],
  ];
  const k = Number(stage);
  const map = (x: V2): V2 => {
    let y = x;
    if (k >= 1) y = Vt(y);
    if (k >= 2) y = S(y);
    if (k >= 3) y = U(y);
    return y;
  };
  const pts: V2[] = [];
  for (let i = 0; i <= 120; i++) {
    const t = (2 * Math.PI * i) / 120;
    pts.push(map([Math.cos(t), Math.sin(t)]));
  }
  const mark = map([Math.cos(0.5), Math.sin(0.5)]);
  const p1 = map(v1);
  const p2 = map(v2);
  const R = Math.max(1.5, s1 + 0.4);
  const names = [
    "the unit circle, with v₁ (blue) and v₂ (red)",
    "after Vᵀ: a rotation (or reflection) takes v₁, v₂ to the axes",
    "after Σ: the axes are stretched by σ₁ and σ₂",
    "after U: the ellipse is turned so its axes lie along u₁ and u₂; this is the image under A",
  ];
  const det = a * d - b * c;

  return (
    <Viz label="Rotate, stretch, rotate">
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
            { value: "0", label: "x" },
            { value: "1", label: "Vᵀx" },
            { value: "2", label: "ΣVᵀx" },
            { value: "3", label: "UΣVᵀx = Ax" },
          ]}
          value={stage}
          onChange={(v) => setStage(v as Stage)}
        />
      </Controls>
      <p className="mono-line">
        A = [{fmt(a)}, {fmt(b)}; {fmt(c)}, {fmt(d)}]: σ₁ = {fmt(s1)}, σ₂ ={" "}
        {fmt(s2)}; v₁ = ({fmt(v1[0])}, {fmt(v1[1])}), u₁ = ({fmt(u1[0])},{" "}
        {fmt(u1[1])})
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-R}
          xmax={R}
          ymin={-R}
          ymax={R}
          width={340}
          height={340}
          label={`stage: ${names[k]}`}
        >
          {(s) => (
            <>
              <path
                d={pts
                  .map(
                    ([x, y], i) =>
                      `${i ? "L" : "M"}${s.x(x).toFixed(2)} ${s.y(y).toFixed(2)}`,
                  )
                  .join(" ")}
                fill="var(--success)"
                fillOpacity={0.12}
                stroke="var(--success)"
                strokeWidth={2}
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={p1[0]}
                y1={p1[1]}
                color="var(--link)"
              />
              <Arrow
                s={s}
                x0={0}
                y0={0}
                x1={p2[0]}
                y1={p2[1]}
                color="var(--error)"
              />
              <circle
                cx={s.x(mark[0])}
                cy={s.y(mark[1])}
                r={4}
                fill="currentColor"
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Showing {names[k]}. The black dot rides along so you can see the
        turning. Av₁ = σ₁u₁ and Av₂ = σ₂u₂: the perpendicular pair v₁, v₂ goes
        to a perpendicular pair, stretched by {fmt(s1)} and {fmt(s2)}. The area
        of the ellipse is π·σ₁σ₂ = π·{fmt(s1 * s2)}, and σ₁σ₂ = |det A| ={" "}
        {fmt(Math.abs(det))}.
        {s2 < 1e-9
          ? " With σ₂ = 0 the ellipse flattens to a segment: A has rank 1."
          : ""}
      </Readout>
    </Viz>
  );
}
