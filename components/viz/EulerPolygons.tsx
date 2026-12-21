"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "smooth" | "root";
const EX: Record<Key, { name: string; F: (t: number, y: number) => number; T: number; ymin: number; ymax: number }> = {
  smooth: { name: "y′ = cos(t + y²), y(0) = c", F: (t, y) => Math.cos(t + y * y), T: 3, ymin: -1, ymax: 2 },
  root: { name: "y′ = 2√|y|, y(0) = c", F: (_t, y) => 2 * Math.sqrt(Math.abs(y)), T: 1.5, ymin: -0.3, ymax: 2.4 },
};

/** Rudin exercise 7.25 (Peano's existence theorem): Euler polygons fₙ with n steps are uniformly bounded and equicontinuous (|fₙ′| ≤ M), so by Arzelà–Ascoli a subsequence converges uniformly, and the limit solves the equation. */
export function EulerPolygons() {
  const [key, setKey] = useState<Key>("smooth");
  const [n, setN] = useState(4);
  const [c1000, setC1000] = useState(0);
  const c = c1000 / 1000;
  const ex = EX[key];
  const polygon = (steps: number) => {
    const pts: [number, number][] = [[0, c]];
    let y = c;
    for (let i = 0; i < steps; i++) {
      const t = (ex.T * i) / steps;
      y += (ex.T / steps) * ex.F(t, y);
      pts.push([(ex.T * (i + 1)) / steps, y]);
    }
    return pts;
  };
  const polys = [n, 2 * n, 4 * n, 8 * n].map(polygon);
  const end = polys.map((p) => p[p.length - 1][1]);
  return (
    <Viz label="Euler polygons and Peano's theorem">
      <Controls>
        <Choice label="Equation" value={key} onChange={setKey} options={(Object.keys(EX) as Key[]).map((k) => ({ value: k, label: EX[k].name }))} />
        <Stepper label="steps n" value={n} min={1} max={40} onChange={setN} />
        <Stepper label="c (thousandths)" value={c1000} min={0} max={500} step={key === "root" ? 1 : 50} onChange={setC1000} format={(v) => fmt(v / 1000, 3)} />
      </Controls>
      <Plot xmin={0} xmax={ex.T} ymin={ex.ymin} ymax={ex.ymax} width={480} height={300} label={`Euler polygons with ${n}, ${2 * n}, ${4 * n} and ${8 * n} steps for ${ex.name}, c = ${fmt(c, 3)}.`}>
        {(s) => (
          <>
            {polys.map((p, j) => (
              <polyline key={j} points={p.map(([t, y]) => `${s.x(t)},${s.y(Math.max(ex.ymin, Math.min(ex.ymax, y)))}`).join(" ")} fill="none" stroke={j === 3 ? "var(--link)" : "currentColor"} strokeWidth={j === 3 ? 1.8 : 1} opacity={j === 3 ? 1 : 0.3 + 0.15 * j} />
            ))}
            {key === "root" ? <polyline points={Array.from({ length: 101 }, (_, i) => (ex.T * i) / 100).map((t) => `${s.x(t)},${s.y(Math.min(ex.ymax, t * t))}`).join(" ")} fill="none" stroke="var(--success)" strokeDasharray="5 4" strokeWidth={1.4} /> : null}
          </>
        )}
      </Plot>
      <Readout>
        {`Values at t = ${fmt(ex.T, 1)}: ${end.map((v) => fmt(v, 4)).join(", ")} for ${n}, ${2 * n}, ${4 * n}, ${8 * n} steps. ${key === "root" ? (c === 0 ? "With c = 0 every Euler polygon stays at 0, and the limit is the solution y = 0. The dashed solution y = t² is just as valid: Peano gives existence, not uniqueness." : "A tiny positive c makes the polygons take off and follow (√c + t)², close to the dashed solution t². Which solution the limit picks depends on how c tends to 0.") : "The polygons all have slopes at most 1, so they form an equicontinuous family, and here they converge to the unique solution."}`}
      </Readout>
    </Viz>
  );
}
