"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";

type Kind = "unif" | "expo" | "tri" | "mixed" | "humps";
const box = (x: number) => (x > 0 && x < 1 ? 1 : 0);
const ex = (x: number) => (x > 0 ? Math.exp(-x) : 0);
const tri = (x: number) => (x > 0 && x < 1 ? x : x >= 1 && x < 2 ? 2 - x : 0);
const hump = (x: number) => (x > 0 && x < 0.4 ? 1.25 : x > 2 && x < 2.4 ? 1.25 : 0);
const P: Record<Kind, [(x: number) => number, (x: number) => number]> = {
  unif: [box, box],
  tri: [tri, box],
  expo: [ex, ex],
  mixed: [ex, box],
  humps: [hump, hump],
};

/** Blitzstein and Hwang, section 8.2: the density of X + Y at t is the area under f_X(x) f_Y(t − x). */
export function SlidingConvolution() {
  const [kind, setKind] = useState<Kind>("unif");
  const [k, setK] = useState(14);
  const t = k / 10;
  const [f, g] = P[kind];
  const conv = (s: number) => {
    const N = 500;
    let a = 0;
    for (let i = 0; i < N; i++) {
      const x = ((i + 0.5) * 5) / N;
      a += f(x) * g(s - x);
    }
    return (a * 5) / N;
  };
  const top = 1.35;
  return (
    <Viz label="adding by sliding">
      <Controls>
        <Choice
          label="densities"
          value={kind}
          onChange={setKind}
          options={[
            { value: "unif", label: "uniform + uniform" },
            { value: "tri", label: "three uniforms" },
            { value: "expo", label: "exponential + exponential" },
            { value: "mixed", label: "exponential + uniform" },
            { value: "humps", label: "two humps, twice" },
          ]}
        />
        <Stepper label="total t" value={k} min={0} max={50} step={2} onChange={setK} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Chart x={[-1, 5]} y={[0, top]} label="First density, the second reversed and slid to t, and their product" height={200}>
        {(s) => (
          <>
            <path d={`${curve((x) => f(x) * g(t - x), -1, 5, s, 900)} L ${s.x(5)} ${s.y(0)} L ${s.x(-1)} ${s.y(0)} Z`} fill="var(--success)" opacity={0.45} />
            <path d={curve(f, -1, 5, s, 900)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve((x) => g(t - x), -1, 5, s, 900)} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" />
          </>
        )}
      </Chart>
      <Chart x={[-1, 5]} y={[0, top]} label="Density of the sum" height={180}>
        {(s) => (
          <>
            <path d={curve(conv, 0, 5, s, 200)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <line x1={s.x(t)} x2={s.x(t)} y1={s.y(0)} y2={s.y(conv(t))} stroke="var(--success)" strokeWidth={3} />
          </>
        )}
      </Chart>
      <Readout>
        Above, as functions of x: the density of X (solid) and that of Y read backwards from t = {t.toFixed(1)}, which is the density of Y at t − x (dashed). Green: their product. Its area is {conv(t).toFixed(3)}, the density of X + Y at t, drawn below.
      </Readout>
    </Viz>
  );
}
