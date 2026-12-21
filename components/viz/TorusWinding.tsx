"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const RATIOS: Record<string, { label: string; r: number; q?: number }> = {
  half: { label: "1/2", r: 0.5, q: 2 },
  twothirds: { label: "2/3", r: 2 / 3, q: 3 },
  fivethirteenths: { label: "5/13", r: 5 / 13, q: 13 },
  sqrt2: { label: "√2 − 1", r: Math.SQRT2 - 1 },
  golden: { label: "(√5 − 1)/2", r: (Math.sqrt(5) - 1) / 2 },
};

/** Arnold section 24: the flow φ1' = ω1, φ2' = ω2 on the torus, drawn on the square with opposite sides glued. If ω2/ω1 is rational every phase curve closes up; if it is irrational every phase curve is dense. The readout counts the cells of a 20 × 20 grid that the curve has visited. */
export function TorusWinding({ ratio = "sqrt2" }: Record<string, string>) {
  const [key, setKey] = useState(RATIOS[ratio] ? ratio : "sqrt2");
  const [turns, setTurns] = useState(8);
  const r = RATIOS[key].r;
  const q = RATIOS[key].q;
  const N = 20;
  const seen = new Set<number>();
  const segs: [number, number, number, number][] = [];
  // Follow the line (φ1, φ2) = (t, r t) mod 1 for 0 ≤ t ≤ turns, breaking it where it wraps.
  let t = 0;
  while (t < turns - 1e-9) {
    const x0 = t % 1;
    const y0 = (r * t) % 1;
    const dx = 1 - x0;
    const dy = (1 - y0) / r;
    const dt = Math.min(dx, dy, turns - t);
    segs.push([x0, y0, x0 + dt, y0 + r * dt]);
    for (let k = 0; k <= 40; k++) {
      const u = t + (dt * k) / 40;
      seen.add(Math.min(N - 1, Math.floor((u % 1) * N)) * N + Math.min(N - 1, Math.floor(((r * u) % 1) * N)));
    }
    t += dt;
  }
  return (
    <Viz label="Winding round a torus">
      <Controls>
        <Choice label="ω2/ω1" options={Object.entries(RATIOS).map(([value, v]) => ({ value, label: v.label }))} value={key} onChange={setKey} />
        <Stepper label="turns of φ1" value={turns} min={1} max={60} onChange={setTurns} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={0} ymax={1} width={340} height={340} label={`The line φ2 = (${RATIOS[key].label})φ1 on the torus, followed for ${turns} turns of φ1, angles measured in whole turns.`}>
        {(s) => (
          <>
            <rect x={s.x(0)} y={s.y(1)} width={s.x(1) - s.x(0)} height={s.y(0) - s.y(1)} fill="none" stroke="currentColor" strokeOpacity={0.5} />
            {segs.map(([x0, y0, x1, y1], i) => (
              <line key={i} x1={s.x(x0)} y1={s.y(y0)} x2={s.x(x1)} y2={s.y(y1)} stroke="var(--link)" strokeWidth={1.2} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        The square stands for the torus: leaving through the right edge you come back at the left, leaving through the top you come back at the bottom. The phase curve has visited {seen.size} of the {N * N} cells of a {N} × {N} grid.{" "}
        {q
          ? `The ratio is rational with denominator ${q}, so the curve closes up after ${q} turns of φ1 and is a closed orbit; more turns add nothing.`
          : `The ratio is irrational, so the curve never closes, and with more turns it comes within any distance of every point of the torus: it is dense.`}
      </Readout>
    </Viz>
  );
}
