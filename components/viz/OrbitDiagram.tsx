"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type W = "full" | "chaos" | "three";
const WINDOWS: Record<W, { lo: number; hi: number; ylo: number; yhi: number; name: string }> = {
  full: { lo: 2.8, hi: 4, ylo: 0, yhi: 1, name: "2.8 ≤ r ≤ 4" },
  chaos: { lo: 3.4, hi: 3.6, ylo: 0.3, yhi: 0.9, name: "3.4 ≤ r ≤ 3.6, the period-doubling cascade" },
  three: { lo: 3.82, hi: 3.86, ylo: 0, yhi: 1, name: "3.82 ≤ r ≤ 3.86, the period-3 window" },
};

/** Strogatz sections 10.2 to 10.4: the orbit diagram of the logistic map x ↦ rx(1 − x). For each r, the orbit of x₀ = ½ is run for 600 steps and the next 150 points are plotted. The fixed point 1 − 1/r gives way to a 2-cycle at r = 3, a 4-cycle at r = 1 + √6 ≈ 3.449, and so on, accumulating at r∞ ≈ 3.5699; beyond that chaos is interrupted by periodic windows, the largest of which opens with a 3-cycle at r = 1 + √8 ≈ 3.8284. */
export function OrbitDiagram({ window = "full" }: Record<string, string>) {
  const [w, setW] = useState<W>(window in WINDOWS ? (window as W) : "full");
  const [k, setK] = useState(50);
  const W0 = WINDOWS[w];
  const cols = 260;
  const dots: [number, number][] = [];
  for (let i = 0; i <= cols; i++) {
    const r = W0.lo + ((W0.hi - W0.lo) * i) / cols;
    let x = 0.5;
    for (let n = 0; n < 600; n++) x = r * x * (1 - x);
    const seen = new Set<number>();
    for (let n = 0; n < 150; n++) {
      x = r * x * (1 - x);
      const row = Math.round(((x - W0.ylo) / (W0.yhi - W0.ylo)) * 330);
      if (row >= 0 && row <= 330 && !seen.has(row)) {
        seen.add(row);
        dots.push([i, row]);
      }
    }
  }
  const r = W0.lo + ((W0.hi - W0.lo) * k) / 100;
  let x = 0.5;
  for (let n = 0; n < 4000; n++) x = r * x * (1 - x);
  const tail: number[] = [];
  for (let n = 0; n < 64; n++) {
    x = r * x * (1 - x);
    tail.push(x);
  }
  let period = 0;
  for (let q = 1; q <= 32; q++) {
    if (tail.slice(0, 32).every((v, i) => Math.abs(v - tail[i + q]) < 1e-6)) {
      period = q;
      break;
    }
  }
  const sx = (v: number) => ((v - W0.lo) / (W0.hi - W0.lo)) * 10;
  return (
    <Viz label="The orbit diagram of the logistic map">
      <Controls>
        <Choice
          label="window"
          options={[
            { value: "full", label: "whole diagram" },
            { value: "chaos", label: "cascade" },
            { value: "three", label: "period 3 window" },
          ]}
          value={w}
          onChange={(v) => {
            setW(v);
            setK(50);
          }}
        />
        <Stepper label="marked r" value={k} min={0} max={100} step={2} onChange={setK} format={() => fmt(r, 4)} />
      </Controls>
      <Plot xmin={0} xmax={10} ymin={0} ymax={10} width={520} height={380} label={`The long-term values of x against r for the logistic map, for ${W0.name}.`}>
        {(s) => (
          <>
            <path d={dots.map(([i, row]) => `M${s.x((10 * i) / cols).toFixed(1)} ${s.y(row / 33).toFixed(1)}h1.3`).join("")} stroke="currentColor" strokeOpacity={0.65} strokeWidth={1.3} fill="none" />
            <line x1={s.x(sx(r))} y1={s.y(0)} x2={s.x(sx(r))} y2={s.y(10)} stroke="var(--error)" strokeOpacity={0.8} />
          </>
        )}
      </Plot>
      <Readout>
        Horizontal axis r from {W0.lo} to {W0.hi}; vertical axis x from {W0.ylo} to {W0.yhi}. At the marked r = {fmt(r, 4)}{" "}
        {period ? `the orbit settles onto an attracting cycle of period ${period}${period === 1 ? `, the fixed point x* = 1 − 1/r = ${fmt(1 - 1 / r, 4)}` : ""}.` : "no attracting cycle of period up to 32 is found: the orbit looks chaotic."}
      </Readout>
    </Viz>
  );
}
