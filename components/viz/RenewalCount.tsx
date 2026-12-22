"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { GAP_OPTIONS, GAPS, type Gap } from "./gaps";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Ross and Peköz, section 6.2: twenty renewal processes with mean gap 1, the line t/mu and the band of the central limit theorem. */
export function RenewalCount() {
  const [gap, setGap] = useState<Gap>("uniform");
  const [t10, setT] = useState(4);
  const [seed, setSeed] = useState(1);
  const T = t10 * 10;
  const u = rng(seed * 23);
  const paths = Array.from({ length: 20 }, () => {
    const at: number[] = [0];
    while (at[at.length - 1] <= T) at.push(at[at.length - 1] + GAPS[gap].draw(u));
    return at;
  });
  const sd = Math.sqrt(GAPS[gap].second - 1);
  const ends = paths.map((p) => p.length - 2);
  const mean = ends.reduce((a, b) => a + b, 0) / ends.length;
  const top = T * 1.7;
  const band = Array.from({ length: 81 }, (_, i) => (i * T) / 80);
  return (
    <Viz label="counting renewals">
      <Choice label="gap between renewals" options={GAP_OPTIONS} value={gap} onChange={setGap} />
      <Controls>
        <Stepper label="time" value={t10} min={1} max={10} format={(v) => String(v * 10)} onChange={setT} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          twenty new processes
        </button>
      </Controls>
      <Chart x={[0, T]} y={[0, top]} height={260} label="Number of renewals up to time t in twenty processes">
        {(s) => (
          <>
            <polygon points={[...band.map((t) => [t, Math.min(top, t + 2 * sd * Math.sqrt(t))]), ...band.map((t) => [t, Math.max(0, t - 2 * sd * Math.sqrt(t))]).reverse()].map(([t, v]) => `${s.x(t)},${s.y(v)}`).join(" ")} fill="var(--success)" opacity={0.16} />
            {paths.map((p, i) => (
              <polyline key={i} points={p.slice(1, -1).flatMap((t, k) => [`${s.x(t)},${s.y(Math.min(top, k))}`, `${s.x(t)},${s.y(Math.min(top, k + 1))}`]).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.6} />
            ))}
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(T)} y2={s.y(T)} stroke="var(--error)" strokeWidth={2} />
          </>
        )}
      </Chart>
      <Readout>
        Red: t/μ with μ = 1. Green: two standard deviations σ√(t/μ³) on each side. At time {T} the twenty counts have the mean {mean.toFixed(1)}; divided by t: {(mean / T).toFixed(3)}. {gap === "bunched" ? "The renewals come in bunches, so the counts vary most." : gap === "regular" ? "No chance at all: every process counts the same." : ""}
      </Readout>
    </Viz>
  );
}
