"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const g = (u: number) => Math.sqrt(1 - u * u);
const SLOPE = -0.7363;
const W: { name: string; one: (u: () => number) => number; v: number }[] = [
  { name: "hit or miss", one: (u) => (u() ** 2 + u() ** 2 <= 1 ? 4 : 0), v: 16 * 0.16855 },
  { name: "conditioning", one: (u) => (4 * (g(u()) + g(u()))) / 2, v: (16 * 0.04982) / 2 },
  { name: "opposites", one: (u) => { const a = u(); return (4 * (g(a) + g(1 - a))) / 2; }, v: 16 * 0.006858 },
  { name: "a control", one: (u) => { const a = u(); const b = u(); return (4 * (g(a) + g(b) - SLOPE * (a * a + b * b - 2 / 3))) / 2; }, v: (16 * 0.001625) / 2 },
];

/** Ross, section 10.4, example 4a: four estimates of pi from the same amount of work, each repeated forty times. */
export function SteadierAverages() {
  const [k, setK] = useState(1);
  const [seed, setSeed] = useState(1);
  const n = [25, 100, 400, 1600][k];
  const u = rng(100 * seed + k);
  const rows = W.map(({ one }) =>
    Array.from({ length: 40 }, () => {
      let s = 0;
      for (let i = 0; i < n; i++) s += one(u);
      return s / n;
    }),
  );
  const sd = (r: number[]) => Math.sqrt(r.reduce((s, x) => s + (x - Math.PI) ** 2, 0) / r.length);
  const half = 1.1 / Math.sqrt(n / 25);
  return (
    <Viz label="the same answer, less noise">
      <Controls>
        <Stepper label="rounds per estimate" value={k} min={0} max={3} format={(v) => String([25, 100, 400, 1600][v])} onChange={setK} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          forty new estimates
        </button>
      </Controls>
      <Chart x={[Math.PI - half, Math.PI + half]} y={[0, 4]} height={220} label="Forty estimates of pi by each of four methods">
        {(s) => (
          <>
            <line x1={s.x(Math.PI)} x2={s.x(Math.PI)} y1={s.y(0)} y2={s.y(4)} stroke="currentColor" strokeDasharray="4 4" />
            {rows.map((r, i) => (
              <g key={i}>
                <text x={s.x(Math.PI - half) + 6} y={s.y(3.8 - i)} fontSize={12} fill="currentColor">{W[i].name}</text>
                {r.map((x, j) => (Math.abs(x - Math.PI) < half ? <circle key={j} cx={s.x(x)} cy={s.y(3.4 - i - 0.05 * (j % 5))} r={3} fill="var(--link)" opacity={0.55} /> : null))}
              </g>
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Typical error (theory in brackets): {W.map((w, i) => `${w.name} ${sd(rows[i]).toFixed(4)} (${Math.sqrt(w.v / n).toFixed(4)})`).join(", ")}. Each round uses two values. The dashed line is at π.
      </Readout>
    </Viz>
  );
}
