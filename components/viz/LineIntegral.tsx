"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { FieldArrows, type V2 } from "./field";

type FKey = "rot" | "rect" | "radial" | "ell" | "grad";
type CKey = "circle" | "semi" | "segment" | "parab" | "rectangle";
const FIELDS: Record<FKey, { name: string; F: V2 }> = {
  rot: { name: "⟨−y, x⟩", F: (x, y) => [-y, x] },
  rect: { name: "⟨x − 2y, y − x⟩", F: (x, y) => [x - 2 * y, y - x] },
  radial: { name: "⟨2x, 2y⟩", F: (x, y) => [2 * x, 2 * y] },
  ell: { name: "⟨y, 3x⟩", F: (x, y) => [y, 3 * x] },
  grad: { name: "⟨−2, y⟩ = ∇(−2x + y²/2)", F: (_x, y) => [-2, y] },
};
type Path = { name: string; r: (s: number) => [number, number]; closed: boolean };
const rectPts: [number, number][] = [[0, 0], [2, 0], [2, 1], [0, 1], [0, 0]];
const PATHS: Record<CKey, Path> = {
  circle: { name: "unit circle, counterclockwise", r: (s) => [Math.cos(2 * Math.PI * s), Math.sin(2 * Math.PI * s)], closed: true },
  semi: { name: "upper half circle from (1, 0) to (−1, 0)", r: (s) => [Math.cos(Math.PI * s), Math.sin(Math.PI * s)], closed: false },
  segment: { name: "segment from (1, 0) to (0, 1)", r: (s) => [1 - s, s], closed: false },
  parab: { name: "y = x² from (−1, 1) to (1.5, 2.25)", r: (s) => { const x = -1 + 2.5 * s; return [x, x * x]; }, closed: false },
  rectangle: {
    name: "rectangle (0,0), (2,0), (2,1), (0,1), counterclockwise",
    r: (s) => {
      const u = Math.min(s, 0.999999) * 6; // perimeter 6
      let acc = 0;
      for (let k = 0; k < 4; k++) {
        const [a, b] = rectPts[k];
        const [c, d] = rectPts[k + 1];
        const L = Math.hypot(c - a, d - b);
        if (u <= acc + L) { const f = (u - acc) / L; return [a + f * (c - a), b + f * (d - b)]; }
        acc += L;
      }
      return [0, 0];
    },
    closed: true,
  },
};

const N = 1200;

/** Work and flux along a path: the integrand F·T or F·N along the curve, a Riemann sum with n pieces, and the running total as a particle moves. */
export function LineIntegral() {
  const [fk, setFk] = useState<FKey>("rot");
  const [ck, setCk] = useState<CKey>("semi");
  const [mode, setMode] = useState("work");
  const [n, setN] = useState(8);
  const [pos, setPos] = useState(20);
  const F = FIELDS[fk].F;
  const P = PATHS[ck];
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) pts.push(P.r(i / N));
  // integrand per small step: F(mid) · dr (work) or F(mid) · (dy, −dx) (flux)
  const steps: number[] = [];
  const cum: number[] = [0];
  for (let i = 0; i < N; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const [u, v] = F((x0 + x1) / 2, (y0 + y1) / 2);
    const dx = x1 - x0, dy = y1 - y0;
    const val = mode === "work" ? u * dx + v * dy : u * dy - v * dx;
    steps.push(val / (Math.hypot(dx, dy) || 1));
    cum.push(cum[i] + val);
  }
  const total = cum[N];
  const upto = Math.round((pos / 20) * N);
  // Riemann sum with n pieces: F at the midpoint of each piece dotted with the chord
  let riem = 0;
  const samples: { x: number; y: number; F: [number, number]; d: [number, number] }[] = [];
  for (let k = 0; k < n; k++) {
    const [a, b] = P.r(k / n);
    const [c, d] = P.r((k + 1) / n);
    const [mx, my] = P.r((k + 0.5) / n);
    const [u, v] = F(mx, my);
    const dx = c - a, dy = d - b;
    riem += mode === "work" ? u * dx + v * dy : u * dy - v * dx;
    samples.push({ x: mx, y: my, F: [u, v], d: mode === "work" ? [dx, dy] : [dy, -dx] });
  }
  const [px, py] = pts[upto];
  return (
    <Viz label="Line integrals: work and flux along a curve">
      <Controls>
        <Choice label="field F" value={fk} onChange={(v) => setFk(v as FKey)} options={(Object.keys(FIELDS) as FKey[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Choice label="curve C" value={ck} onChange={(v) => setCk(v as CKey)} options={(Object.keys(PATHS) as CKey[]).map((k) => ({ value: k, label: PATHS[k].name }))} />
        <Choice label="integral" value={mode} onChange={setMode} options={[{ value: "work", label: "work ∫ F · T ds" }, { value: "flux", label: "flux ∫ F · N ds" }]} />
        <Stepper label="pieces n" value={n} min={1} max={40} step={1} onChange={setN} />
        <Stepper label="particle position" value={pos} min={0} max={20} step={1} onChange={setPos} format={(p) => `${p * 5}%`} />
      </Controls>
      <p className="mono-line">
        Riemann sum with {n} pieces = {fmt(riem, 4)}; integral over the whole curve = <span className="hot">{fmt(total, 4)}</span>; accumulated up to the particle = {fmt(cum[upto], 4)}
      </p>
      <Plot xmin={-2.2} xmax={2.8} ymin={-1.6} ymax={2.6} width={440} height={370} label={`The ${mode === "work" ? "work" : "flux"} of ${FIELDS[fk].name} along the ${P.name}. Green parts of the curve add, red parts subtract.`}>
        {(s) => (
          <>
            <FieldArrows s={s} F={F} box={[-2.2, 2.8, -1.6, 2.6]} n={14} opacity={0.25} />
            {steps.map((v, i) => (i % 4 === 0 ? <line key={i} x1={s.x(pts[i][0])} y1={s.y(pts[i][1])} x2={s.x(pts[Math.min(N, i + 4)][0])} y2={s.y(pts[Math.min(N, i + 4)][1])} stroke={v > 1e-9 ? "var(--success, #2e7d32)" : v < -1e-9 ? "var(--error)" : "currentColor"} strokeWidth={4} opacity={0.7} /> : null))}
            {samples.map((p, k) => (
              <g key={k}>
                <Arrow s={s} x0={p.x} y0={p.y} x1={p.x + 0.35 * p.F[0]} y1={p.y + 0.35 * p.F[1]} color="var(--link)" width={1.6} />
                <Arrow s={s} x0={p.x} y0={p.y} x1={p.x + p.d[0]} y1={p.y + p.d[1]} color="currentColor" width={1.2} dash="3 2" />
              </g>
            ))}
            <circle cx={s.x(px)} cy={s.y(py)} r={6} fill="var(--error)" stroke="white" strokeWidth={1.5} />
          </>
        )}
      </Plot>
      <Readout>{`The curve is coloured by the sign of the integrand: green where the field helps (F · T > 0 for work, or crosses to the right of the direction of travel for flux) and red where it opposes. Each of the n pieces carries a blue field arrow at its midpoint and a dashed arrow: the chord Δr for work, or the chord turned a quarter turn clockwise, ⟨Δy, −Δx⟩, for flux. The Riemann sum adds the dot products; as n grows it settles on the integral. Move the particle to watch the total build up. Try the gradient field ⟨−2, y⟩ on the unit circle: the work around a closed curve comes out zero.`}</Readout>
    </Viz>
  );
}
