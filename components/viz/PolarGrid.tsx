"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

type Key = "disc" | "annulus" | "cardioid" | "rose";

const REGIONS: Record<Key, { name: string; inner: (t: number) => number; outer: (t: number) => number; t0: number; t1: number; area: number; areaText: string }> = {
  disc: { name: "disc r ≤ 2", inner: () => 0, outer: () => 2, t0: 0, t1: 2 * Math.PI, area: 4 * Math.PI, areaText: "4π" },
  annulus: { name: "half annulus 1 ≤ r ≤ 2, 0 ≤ θ ≤ π", inner: () => 1, outer: () => 2, t0: 0, t1: Math.PI, area: 1.5 * Math.PI, areaText: "3π/2" },
  cardioid: { name: "cardioid r ≤ 1 + cos θ", inner: () => 0, outer: (t) => 1 + Math.cos(t), t0: 0, t1: 2 * Math.PI, area: 1.5 * Math.PI, areaText: "3π/2" },
  rose: { name: "rose petal r ≤ 2 cos 2θ, |θ| ≤ π/4", inner: () => 0, outer: (t) => 2 * Math.cos(2 * t), t0: -Math.PI / 4, t1: Math.PI / 4, area: Math.PI / 2, areaText: "π/2" },
};

function cellPath(r0: number, r1: number, a0: number, a1: number, s: Scale): string {
  const N = 10;
  const pts: string[] = [];
  for (let k = 0; k <= N; k++) {
    const a = a0 + ((a1 - a0) * k) / N;
    pts.push(`${s.x(r1 * Math.cos(a))},${s.y(r1 * Math.sin(a))}`);
  }
  for (let k = N; k >= 0; k--) {
    const a = a0 + ((a1 - a0) * k) / N;
    pts.push(`${s.x(r0 * Math.cos(a))},${s.y(r0 * Math.sin(a))}`);
  }
  return "M" + pts.join("L") + "Z";
}

/** Polar rectangles: the cell between radii r and r + Δr and angles θ and θ + Δθ has area r* Δr Δθ, not Δr Δθ. */
export function PolarGrid() {
  const [key, setKey] = useState<Key>("cardioid");
  const [m, setM] = useState(4);
  const [n, setN] = useState(12);
  const [ring, setRing] = useState(4);
  const R = REGIONS[key];
  const dt = (R.t1 - R.t0) / n;
  let good = 0;
  let bad = 0;
  const cells: { r0: number; r1: number; a0: number; a1: number; i: number }[] = [];
  for (let j = 0; j < n; j++) {
    const a0 = R.t0 + j * dt;
    const mid = a0 + dt / 2;
    const lo = R.inner(mid);
    const hi = Math.max(lo, R.outer(mid));
    const dr = (hi - lo) / m;
    for (let i = 0; i < m; i++) {
      const r0 = lo + i * dr;
      const r1 = r0 + dr;
      good += ((r0 + r1) / 2) * dr * dt;
      bad += dr * dt;
      cells.push({ r0, r1, a0, a1: a0 + dt, i });
    }
  }
  const k = Math.min(ring, m) - 1;
  const sample = cells.find((c) => c.i === k);
  const exact = sample ? ((sample.r1 ** 2 - sample.r0 ** 2) / 2) * dt : 0;
  const rStar = sample ? (sample.r0 + sample.r1) / 2 : 0;
  const drS = sample ? sample.r1 - sample.r0 : 0;
  return (
    <Viz label="Polar rectangles and the factor r">
      <Controls>
        <Choice label="region" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(REGIONS) as Key[]).map((q) => ({ value: q, label: REGIONS[q].name }))} />
        <Stepper label="m (radial cuts)" value={m} min={1} max={12} step={1} onChange={setM} />
        <Stepper label="n (angular cuts)" value={n} min={2} max={48} step={2} onChange={setN} />
        <Stepper label="highlight ring" value={Math.min(ring, m)} min={1} max={m} step={1} onChange={setRing} />
      </Controls>
      <p className="mono-line">
        one cell in ring {Math.min(ring, m)}: r* = {fmt(rStar)}, Δr = {fmt(drS)}, Δθ = {fmt(dt)}; exact area ½(r₁² − r₀²)Δθ = {fmt(exact, 4)} = r* Δr Δθ = {fmt(rStar * drS * dt, 4)}, but Δr Δθ = {fmt(drS * dt, 4)}
      </p>
      <p className="mono-line">
        Σ r* Δr Δθ = <span className="hot">{fmt(good, 4)}</span>; Σ Δr Δθ = {fmt(bad, 4)}; true area {R.areaText} = {fmt(R.area, 4)}
      </p>
      <Plot xmin={-2.4} xmax={2.4} ymin={-2.4} ymax={2.4} width={360} height={360} label={`The ${R.name} divided into polar rectangles.`}>
        {(s) => (
          <>
            {cells.map((c, idx) => (
              <path key={idx} d={cellPath(c.r0, c.r1, c.a0, c.a1, s)} fill={c.i === k ? "var(--error)" : "var(--link)"} fillOpacity={c.i === k ? 0.35 : 0.12} stroke="var(--link)" strokeWidth={0.8} />
            ))}
            <circle cx={s.x(0)} cy={s.y(0)} r={3} fill="currentColor" />
          </>
        )}
      </Plot>
      <Readout>{`The region is cut by circles and rays into polar rectangles. Each cell spans Δr in the radial direction, but its arcs have lengths r Δθ, so its area is r* Δr Δθ, where r* is the middle radius: this is exact, not just an approximation. Cells near the origin are tiny slivers; cells far out are large. Summing r* Δr Δθ gives the area of the (slightly jagged) region, which approaches the true area; summing Δr Δθ without the factor r is the area of a rectangle in the rθ-plane, a different and wrong number. That missing r is why dA = r dr dθ.`}</Readout>
    </Viz>
  );
}
