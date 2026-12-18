"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type V3 = [number, number, number];
type Key = "cyc" | "swirl";
const FIELDS: Record<Key, { name: string; curl: (p: V3) => V3; circ: number; circText: string }> = {
  cyc: { name: "F = (y, z, x)", curl: () => [-1, -1, -1], circ: -Math.PI, circText: "−π" },
  swirl: { name: "F = (−y + z², x, xz)", curl: (p) => [0, 2 * p[2] - p[2], 2], circ: 2 * Math.PI, circText: "2π" },
};

/** Stokes' theorem: every cap z = (1 − x² − y²)(h + t x) spanning the unit circle carries the same flux of curl F, equal to the circulation round the rim. */
export function StokesCaps() {
  const [key, setKey] = useState<Key>("swirl");
  const [h10, setH10] = useState(8);
  const [t10, setT10] = useState(5);
  const h = h10 / 10;
  const t = t10 / 10;
  const f = FIELDS[key];
  const z = (x: number, y: number) => (1 - x * x - y * y) * (h + t * x);
  const zx = (x: number, y: number) => -2 * x * (h + t * x) + (1 - x * x - y * y) * t;
  const zy = (x: number, y: number) => -2 * y * (h + t * x);
  const NR = 40;
  const NT = 64;
  let flux = 0;
  for (let i = 0; i < NR; i++)
    for (let j = 0; j < NT; j++) {
      const r = (i + 0.5) / NR;
      const th = ((j + 0.5) * 2 * Math.PI) / NT;
      const x = r * Math.cos(th);
      const y = r * Math.sin(th);
      const c = f.curl([x, y, z(x, y)]);
      flux += (-c[0] * zx(x, y) - c[1] * zy(x, y) + c[2]) * r * (1 / NR) * ((2 * Math.PI) / NT);
    }
  return (
    <Viz label="Many surfaces, one boundary">
      <Controls>
        <Choice<Key> label="Field" value={key} onChange={setKey} options={(Object.keys(FIELDS) as Key[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Stepper label="height h" value={h10} min={-20} max={20} onChange={setH10} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="tilt t" value={t10} min={-10} max={10} onChange={setT10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-1.4} xmax={1.4} ymin={-2.2} ymax={2.2} width={320} height={300} label={`The cross-section y = 0 of the cap z = (1 − x² − y²)(${fmt(h, 1)} + ${fmt(t, 1)}x), which spans the unit circle in the plane z = 0.`}>
        {(s) => (
          <>
            <line x1={s.x(-1)} x2={s.x(1)} y1={s.y(0)} y2={s.y(0)} stroke="var(--link)" strokeWidth={3} opacity={0.35} />
            <path d={curve((x) => z(x, 0), -1, 1, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(-1)} cy={s.y(0)} r={4} fill="var(--error)" />
            <circle cx={s.x(1)} cy={s.y(0)} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        flux of curl F through the cap {fmt(flux, 4)} · circulation round the rim {f.circText} = {fmt(f.circ, 4)}
      </p>
      <Readout>
        {`The rim (the two red points in this cross-section) is fixed, and the cap above it can bulge up, down or sideways. The flux of curl F changes from point to point on each cap, yet the total stays at the circulation ${f.circText}. Stokes' theorem says only the boundary matters.`}
      </Readout>
    </Viz>
  );
}
