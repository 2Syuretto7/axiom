"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Fn = "strang" | "max" | "valley";
const FNS: Record<
  Fn,
  {
    label: string;
    F: (x: number, y: number) => number;
    p: [number, number];
    H: [number, number, number];
  }
> = {
  strang: {
    label: "7 + 2(x + y)² − y sin y − x³ at (0, 0)",
    F: (x, y) => 7 + 2 * (x + y) ** 2 - y * Math.sin(y) - x ** 3,
    p: [0, 0],
    H: [4, 4, 2],
  },
  max: {
    label: "(x² − 2x) cos y at (1, π)",
    F: (x, y) => (x * x - 2 * x) * Math.cos(y),
    p: [1, Math.PI],
    H: [-2, 0, -1],
  },
  valley: {
    label: "x⁴/4 + x²y + y² at (0, 0)",
    F: (x, y) => x ** 4 / 4 + x * x * y + y * y,
    p: [0, 0],
    H: [0, 0, 2],
  },
};

/** Strang 6.1 (the Taylor series F(x) = F(0) + xᵀ grad F + ½ xᵀAx + …): along the line through a stationary point in the direction d, F rises or falls like ½ (dᵀAd) t², where A is the matrix of second derivatives. */
export function HessianSlice() {
  const [fn, setFn] = useState<Fn>("strang");
  const [th, setTh] = useState(0);
  const { F, p, H } = FNS[fn];
  const d = [Math.cos((th * Math.PI) / 180), Math.sin((th * Math.PI) / 180)];
  const q = H[0] * d[0] * d[0] + 2 * H[1] * d[0] * d[1] + H[2] * d[1] * d[1];
  const F0 = F(p[0], p[1]);
  const slice = (t: number) => F(p[0] + t * d[0], p[1] + t * d[1]) - F0;
  const quad = (t: number) => 0.5 * q * t * t;
  const T = 1;
  const Y = 2;
  return (
    <Viz label="Second derivatives decide, direction by direction">
      <Controls>
        <Choice
          label="F"
          value={fn}
          onChange={setFn}
          options={(Object.keys(FNS) as Fn[]).map((k) => ({
            value: k,
            label: FNS[k].label,
          }))}
        />
      </Controls>
      <Controls>
        <Stepper
          label="direction θ"
          value={th}
          min={0}
          max={165}
          step={15}
          onChange={setTh}
          format={(v) => `${fmt(v)}°`}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-T}
          xmax={T}
          ymin={-Y}
          ymax={Y}
          width={420}
          height={260}
          label="F along the line through the point, minus F there (blue), and ½ (dᵀAd) t² (red dashed)"
        >
          {(s) => (
            <>
              <path
                d={curve(slice, -T, T, s)}
                fill="none"
                stroke="var(--link)"
                strokeWidth={3}
              />
              <path
                d={curve(quad, -T, T, s)}
                fill="none"
                stroke="var(--error)"
                strokeWidth={1.5}
                strokeDasharray="5 3"
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        The matrix of second derivatives at the point is A = [{fmt(H[0])},{" "}
        {fmt(H[1])}; {fmt(H[1])}, {fmt(H[2])}]. In the direction d = (
        {fmt(d[0])}, {fmt(d[1])}), dᵀAd = {fmt(q)}, so near t = 0 the slice{" "}
        {q > 1e-9
          ? "curves up"
          : q < -1e-9
            ? "curves down"
            : "is flat to second order, and higher terms decide"}
        . Turn θ through all directions:{" "}
        {fn === "strang"
          ? "some go up and some go down, so this is a saddle."
          : fn === "max"
            ? "every direction curves down, so this is a maximum."
            : "one direction is flat, so A is only semidefinite and the second derivatives cannot decide alone."}
      </Readout>
    </Viz>
  );
}
