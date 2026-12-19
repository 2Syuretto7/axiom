"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { convexHull, type P2 } from "./hull";

type Kind = "bezier" | "bspline";
type Which = "0" | "1" | "2" | "3";

const lerp = (a: P2, b: P2, t: number): P2 => [
  (1 - t) * a[0] + t * b[0],
  (1 - t) * a[1] + t * b[1],
];

/** The cubic B-spline segment of Lay's practice problems in section 8.6. */
function bspline(p: P2[], t: number): P2 {
  const w = [
    (1 - t) ** 3,
    3 * t ** 3 - 6 * t ** 2 + 4,
    -3 * t ** 3 + 3 * t ** 2 + 3 * t + 1,
    t ** 3,
  ].map((c) => c / 6);
  return [
    w.reduce((s, c, i) => s + c * p[i][0], 0),
    w.reduce((s, c, i) => s + c * p[i][1], 0),
  ];
}

/** Lay 8.3 exercises 21 to 24 and 8.6 (Bézier curves, tangent vectors, the convex hull property, B-splines): de Casteljau's construction of a cubic Bézier curve by repeated convex combinations. */
export function BezierCasteljau() {
  const [pts, setPts] = useState<P2[]>([
    [1, 1],
    [2, 6],
    [7, 6],
    [9, 1],
  ]);
  const [which, setWhich] = useState<Which>("1");
  const [t, setT] = useState(0.4);
  const [kind, setKind] = useState<Kind>("bezier");
  const i = Number(which);
  const move = (k: 0 | 1, v: number) =>
    setPts(
      (old) =>
        old.map((q, j) =>
          j === i ? (k === 0 ? [v, q[1]] : [q[0], v]) : q,
        ) as P2[],
    );

  // de Casteljau levels
  const l1 = [
    lerp(pts[0], pts[1], t),
    lerp(pts[1], pts[2], t),
    lerp(pts[2], pts[3], t),
  ];
  const l2 = [lerp(l1[0], l1[1], t), lerp(l1[1], l1[2], t)];
  const bez = (u: number): P2 => {
    const a = [
      lerp(pts[0], pts[1], u),
      lerp(pts[1], pts[2], u),
      lerp(pts[2], pts[3], u),
    ];
    return lerp(lerp(a[0], a[1], u), lerp(a[1], a[2], u), u);
  };
  const curve = (f: (u: number) => P2) =>
    Array.from({ length: 101 }, (_, k) => f(k / 100));
  const path = curve(kind === "bezier" ? bez : (u) => bspline(pts, u));
  const x = kind === "bezier" ? l2[0] : bspline(pts, t);
  const hull = convexHull(pts);
  const d: P2 = [3 * (l2[1][0] - l2[0][0]), 3 * (l2[1][1] - l2[0][1])];
  const pt = (q: P2) => `(${fmt(q[0], 2)}, ${fmt(q[1], 2)})`;

  return (
    <Viz label="Cubic Bézier curves by repeated averaging">
      <Controls>
        <Choice
          label="curve"
          options={[
            { value: "bezier" as Kind, label: "Bézier" },
            { value: "bspline" as Kind, label: "B-spline" },
          ]}
          value={kind}
          onChange={setKind}
        />
        <Stepper
          label="t"
          value={t}
          min={0}
          max={1}
          step={0.05}
          onChange={setT}
          format={(v) => fmt(v, 2)}
        />
      </Controls>
      <Controls>
        <Choice
          label="control point to move"
          options={(["0", "1", "2", "3"] as Which[]).map((v) => ({
            value: v,
            label: `p${"₀₁₂₃"[Number(v)]}`,
          }))}
          value={which}
          onChange={setWhich}
        />
        <Stepper
          label="x"
          value={pts[i][0]}
          min={0}
          max={10}
          step={0.5}
          onChange={(v) => move(0, v)}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="y"
          value={pts[i][1]}
          min={0}
          max={8}
          step={0.5}
          onChange={(v) => move(1, v)}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-0.5}
        xmax={10.5}
        ymin={-0.5}
        ymax={8.5}
        width={420}
        height={350}
        label="four control points, their convex hull, the averaging construction at parameter t, and the curve"
      >
        {(s) => {
          const P = (q: P2[]) =>
            q.map((v) => `${s.x(v[0])},${s.y(v[1])}`).join(" ");
          return (
            <>
              <polygon
                points={P(hull)}
                fill="var(--link)"
                fillOpacity={0.08}
                stroke="none"
              />
              <polyline
                points={P(pts)}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.5}
                strokeDasharray="4 3"
              />
              {kind === "bezier" && (
                <>
                  <polyline
                    points={P(l1)}
                    fill="none"
                    stroke="var(--success)"
                  />
                  <polyline points={P(l2)} fill="none" stroke="var(--error)" />
                  {[...l1, ...l2].map((q, k) => (
                    <circle
                      key={k}
                      cx={s.x(q[0])}
                      cy={s.y(q[1])}
                      r={3}
                      fill={k < 3 ? "var(--success)" : "var(--error)"}
                    />
                  ))}
                </>
              )}
              <polyline
                points={P(path)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={2.5}
              />
              {pts.map((q, k) => (
                <g key={k}>
                  <circle
                    cx={s.x(q[0])}
                    cy={s.y(q[1])}
                    r={k === i ? 6 : 4}
                    fill="currentColor"
                  />
                  <text
                    x={s.x(q[0]) + 7}
                    y={s.y(q[1]) - 7}
                    fontSize={12}
                    fill="currentColor"
                  >
                    p{"₀₁₂₃"[k]}
                  </text>
                </g>
              ))}
              <circle cx={s.x(x[0])} cy={s.y(x[1])} r={5} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {kind === "bezier" ? (
          <>
            At t = {fmt(t, 2)}, the green points divide each side of the control
            polygon in the ratio t : 1 − t, the red points do the same to the
            green segments, and one more step gives x(t) = {pt(x)}. Every step
            is a convex combination, so the curve stays in the shaded convex
            hull of p₀, …, p₃. The red segment is tangent to the curve, and
            x′(t) is 3 times the vector along it, {pt(d)}; at the ends this is
            3(p₁ − p₀) and 3(p₃ − p₂).
          </>
        ) : (
          <>
            The B-spline segment with the same control points is x(t) = ⅙[(1 −
            t)³p₀ + (3t³ − 6t² + 4)p₁ + (−3t³ + 3t² + 3t + 1)p₂ + t³p₃], here{" "}
            {pt(x)} at t = {fmt(t, 2)}. Its weights are positive and add to 1,
            so it too stays in the hull, but it starts at ⅙(p₀ + 4p₁ + p₂) ={" "}
            {pt(bspline(pts, 0))} and ends at ⅙(p₁ + 4p₂ + p₃) ={" "}
            {pt(bspline(pts, 1))}: it passes through none of its control points.
          </>
        )}
      </Readout>
    </Viz>
  );
}
