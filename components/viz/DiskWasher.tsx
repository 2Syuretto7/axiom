"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "sqrt" | "quad" | "sphere" | "washer" | "shifted";
type Ex = { name: string; R: (x: number) => number; r: (x: number) => number; a: number; b: number; axis: number; exact: number; exactText: string; win: [number, number, number, number]; top: (x: number) => number; bottom: (x: number) => number };
const EX: Record<Key, Ex> = {
  sqrt: { name: "y = √x on [1, 4], about the x-axis", R: Math.sqrt, r: () => 0, a: 1, b: 4, axis: 0, exact: 7.5 * Math.PI, exactText: "15π/2", win: [0, 4.6, -2.6, 2.6], top: Math.sqrt, bottom: () => 0 },
  quad: { name: "y = x² − 4x + 5 on [1, 4], about the x-axis", R: (x) => x * x - 4 * x + 5, r: () => 0, a: 1, b: 4, axis: 0, exact: (78 * Math.PI) / 5, exactText: "78π/5", win: [0, 4.6, -5.5, 5.5], top: (x) => x * x - 4 * x + 5, bottom: () => 0 },
  sphere: { name: "y = √(1 − x²), about the x-axis (a ball)", R: (x) => Math.sqrt(Math.max(0, 1 - x * x)), r: () => 0, a: -1, b: 1, axis: 0, exact: (4 * Math.PI) / 3, exactText: "4π/3", win: [-1.4, 1.4, -1.3, 1.3], top: (x) => Math.sqrt(Math.max(0, 1 - x * x)), bottom: () => 0 },
  washer: { name: "between y = x and y = 1/x on [1, 4], about the x-axis", R: (x) => x, r: (x) => 1 / x, a: 1, b: 4, axis: 0, exact: (81 * Math.PI) / 4, exactText: "81π/4", win: [0, 4.6, -4.6, 4.6], top: (x) => x, bottom: (x) => 1 / x },
  shifted: { name: "under y = 4 − x on [0, 4], about the line y = −2", R: (x) => 6 - x, r: () => 2, a: 0, b: 4, axis: -2, exact: (160 * Math.PI) / 3, exactText: "160π/3", win: [-0.5, 4.6, -8.5, 4.5], top: (x) => 4 - x, bottom: () => 0 },
};
const NS = [4, 8, 16, 32];

/** A region revolved about a horizontal axis, cut into disks or washers: volume ≈ Σ π(R² − r²)Δx. */
export function DiskWasher() {
  const [key, setKey] = useState<Key>("sqrt");
  const [ni, setNi] = useState(1);
  const [pick, setPick] = useState(3);
  const E = EX[key];
  const n = NS[ni];
  const dx = (E.b - E.a) / n;
  const mids = Array.from({ length: n }, (_, i) => E.a + (i + 0.5) * dx);
  const sum = mids.reduce((t, x) => t + Math.PI * (E.R(x) ** 2 - E.r(x) ** 2) * dx, 0);
  const k = Math.min(pick, n - 1);
  const xk = mids[k];
  const [x0, x1, y0, y1] = E.win;
  return (
    <Viz label="volumes by disks and washers">
      <Controls>
        <Choice label="Solid" value={key} onChange={(v) => { setKey(v); setPick(3); }} options={(Object.keys(EX) as Key[]).map((v) => ({ value: v, label: EX[v].name }))} />
      </Controls>
      <Controls>
        <Stepper label="slices" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
        <Stepper label="highlight slice" value={k} min={0} max={n - 1} onChange={setPick} format={(i) => String(i + 1)} />
      </Controls>
      <p className="mono-line">
        slice {k + 1}: R = {fmt(E.R(xk), 3)}, r = {fmt(E.r(xk), 3)}, volume π(R² − r²)Δx = {fmt(Math.PI * (E.R(xk) ** 2 - E.r(xk) ** 2) * dx, 4)} · <span className="hot">sum = {fmt(sum, 5)}, exact {E.exactText} ≈ {fmt(E.exact, 5)}</span>
      </p>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={480} height={320} label={`The solid formed by revolving the region ${E.name}, cut into ${n} slices.`}>
        {(s) => {
          const ry = (v: number) => Math.abs(s.y(E.axis + v) - s.y(E.axis));
          return (
            <>
              <line x1={s.x(x0)} x2={s.x(x1)} y1={s.y(E.axis)} y2={s.y(E.axis)} stroke="var(--success)" strokeDasharray="6 4" />
              {mids.map((x, i) => {
                const R = ry(E.R(x));
                const r = ry(E.r(x));
                const w = Math.max(1, s.x(x + dx / 2) - s.x(x - dx / 2));
                const hot = i === k;
                return (
                  <g key={i} opacity={hot ? 1 : 0.55}>
                    <rect x={s.x(x - dx / 2)} y={s.y(E.axis) - R} width={w} height={R - r} fill={hot ? "var(--error)" : "var(--link)"} opacity={0.35} />
                    <rect x={s.x(x - dx / 2)} y={s.y(E.axis) + r} width={w} height={R - r} fill={hot ? "var(--error)" : "var(--link)"} opacity={0.35} />
                    <ellipse cx={s.x(x + dx / 2)} cy={s.y(E.axis)} rx={Math.max(2, R * 0.25)} ry={R} fill="none" stroke={hot ? "var(--error)" : "var(--link)"} strokeWidth={hot ? 2 : 1} />
                    {r > 0 ? <ellipse cx={s.x(x + dx / 2)} cy={s.y(E.axis)} rx={Math.max(1, r * 0.25)} ry={r} fill="none" stroke={hot ? "var(--error)" : "var(--link)"} strokeWidth={hot ? 2 : 1} /> : null}
                  </g>
                );
              })}
              <path d={curve(E.top, E.a, E.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              <path d={curve(E.bottom, E.a, E.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
              <path d={curve((x) => 2 * E.axis - E.top(x), E.a, E.b, s, 300)} fill="none" stroke="currentColor" strokeWidth={1} strokeDasharray="4 3" />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`The solid lines bound the region; the dashed line is its mirror image across the axis of revolution (green). Each slice is ${E.r(xk) > 0 ? "a washer: a disk of radius R with a hole of radius r" : "a disk of radius R"}, of thickness Δx = ${fmt(dx, 3)}. Doubling the number of slices brings the sum closer to the integral.`}
      </Readout>
    </Viz>
  );
}
