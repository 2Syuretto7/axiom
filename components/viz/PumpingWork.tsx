"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "cyl" | "cone" | "bowl";
type Tank = { name: string; H: number; R: number; r: (x: number) => number; a: number; b: number; w: number; unit: string; work: string; exact: number; exactText: string };
const TANKS: Record<Key, Tank> = {
  cyl: { name: "cylinder, radius 4 m, height 10 m, water 8 m deep", H: 10, R: 4, r: () => 4, a: 2, b: 10, w: 9800, unit: "m", work: "J", exact: 7526400 * Math.PI, exactText: "7 526 400π" },
  cone: { name: "inverted cone, radius 4 ft, height 12 ft, pump until 4 ft remain", H: 12, R: 4, r: (x) => 4 - x / 3, a: 0, b: 8, w: 62.4, unit: "ft", work: "ft-lb", exact: (62.4 * 512 * Math.PI) / 3, exactText: "62.4 · 512π/3" },
  bowl: { name: "hemispherical bowl, radius 3 m, full", H: 3, R: 3, r: (x) => Math.sqrt(Math.max(0, 9 - x * x)), a: 0, b: 3, w: 9800, unit: "m", work: "J", exact: (9800 * 81 * Math.PI) / 4, exactText: "9800 · 81π/4" },
};
const NS = [4, 8, 16, 40];

/** Pumping a tank empty layer by layer: work ≈ Σ (weight of layer) × (distance lifted). */
export function PumpingWork() {
  const [key, setKey] = useState<Key>("cyl");
  const [ni, setNi] = useState(1);
  const [pick, setPick] = useState(3);
  const T = TANKS[key];
  const n = NS[ni];
  const dx = (T.b - T.a) / n;
  const mids = Array.from({ length: n }, (_, i) => T.a + (i + 0.5) * dx);
  const layerWeight = (x: number) => T.w * Math.PI * T.r(x) ** 2 * dx;
  const total = mids.reduce((t, x) => t + layerWeight(x) * x, 0);
  const k = Math.min(pick, n - 1);
  const xk = mids[k];
  const Y = (depth: number) => T.H - depth;
  const pad = T.R * 0.35;
  return (
    <Viz label="work done pumping a tank">
      <Controls>
        <Choice label="Tank" value={key} onChange={(v) => { setKey(v); setPick(3); }} options={(Object.keys(TANKS) as Key[]).map((v) => ({ value: v, label: TANKS[v].name }))} />
      </Controls>
      <Controls>
        <Stepper label="layers" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
        <Stepper label="highlight layer" value={k} min={0} max={n - 1} onChange={setPick} format={(i) => String(i + 1)} />
      </Controls>
      <p className="mono-line">
        layer {k + 1}: depth {fmt(xk, 3)} {T.unit}, weight {fmt(layerWeight(xk), 1)}, work {fmt(layerWeight(xk) * xk, 1)} {T.work} · <span className="hot">sum = {fmt(total, 0)}, exact {T.exactText} ≈ {fmt(T.exact, 0)} {T.work}</span>
      </p>
      <Plot xmin={-T.R - pad} xmax={T.R + pad} ymin={-pad * 0.6} ymax={T.H + pad} width={420} height={320} label={`Cross-section of a ${T.name}, with the water cut into ${n} horizontal layers.`}>
        {(s) => {
          const wall: string[] = [];
          const steps = 60;
          for (let i = 0; i <= steps; i++) { const x = (T.H * i) / steps; wall.push(`${s.x(-T.r(x))},${s.y(Y(x))}`); }
          for (let i = steps; i >= 0; i--) { const x = (T.H * i) / steps; wall.push(`${s.x(T.r(x))},${s.y(Y(x))}`); }
          return (
            <>
              {mids.map((x, i) => {
                const hot = i === k;
                return <rect key={i} x={s.x(-T.r(x))} y={s.y(Y(x - dx / 2))} width={s.x(T.r(x)) - s.x(-T.r(x))} height={Math.max(1, s.y(Y(x + dx / 2)) - s.y(Y(x - dx / 2)))} fill={hot ? "var(--error)" : "var(--link)"} opacity={hot ? 0.6 : i % 2 ? 0.22 : 0.32} />;
              })}
              <polyline points={wall.join(" ")} fill="none" stroke="currentColor" strokeWidth={2} />
              <line x1={s.x(-T.R - pad)} x2={s.x(T.R + pad)} y1={s.y(T.H)} y2={s.y(T.H)} stroke="var(--success)" strokeDasharray="6 4" />
              <line x1={s.x(0)} x2={s.x(0)} y1={s.y(Y(xk))} y2={s.y(T.H) + 6} stroke="var(--error)" strokeWidth={2} />
              <polygon points={`${s.x(0) - 5},${s.y(T.H) + 12} ${s.x(0) + 5},${s.y(T.H) + 12} ${s.x(0)},${s.y(T.H) + 2}`} fill="var(--error)" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Measure depth x downwards from the top of the tank (green). The highlighted layer is a thin disk of radius ${fmt(T.r(xk), 3)} ${T.unit} and thickness ${fmt(dx, 3)} ${T.unit}; its weight is density × π r² Δx, and it must be lifted a distance x to the top. Adding weight × distance over all layers gives a Riemann sum for ∫ density · π r(x)² · x dx.`}
      </Readout>
    </Viz>
  );
}
