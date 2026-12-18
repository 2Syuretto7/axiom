"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { FieldArrows, type V2 } from "./field";
import { levelSegments, niceLevels, segPath } from "./surface";

type Key = "quad" | "book" | "grav" | "vortex" | "nonc" | "rot";
const FIELDS: Record<Key, { name: string; F: V2; f?: (x: number, y: number) => number; test: string }> = {
  quad: { name: "⟨2x, 4y⟩ = ∇(x² + 2y²)", F: (x, y) => [2 * x, 4 * y], f: (x, y) => x * x + 2 * y * y, test: "P_y = 0 = Q_x on the whole plane: conservative" },
  book: { name: "⟨2xy³, 3x²y² + cos y⟩", F: (x, y) => [2 * x * y ** 3, 3 * x * x * y * y + Math.cos(y)], f: (x, y) => x * x * y ** 3 + Math.sin(y), test: "P_y = 6xy² = Q_x on the whole plane: conservative, f = x²y³ + sin y" },
  grav: { name: "−⟨x, y⟩/r³ (gravity)", F: (x, y) => { const r = Math.hypot(x, y); return r < 1e-3 ? [NaN, NaN] : [-x / r ** 3, -y / r ** 3]; }, f: (x, y) => 1 / Math.hypot(x, y), test: "a gradient on the punctured plane, f = 1/r: path independent as long as paths avoid the origin" },
  vortex: { name: "⟨−y, x⟩/(x² + y²) (whirlpool)", F: (x, y) => { const r2 = x * x + y * y; return r2 < 1e-6 ? [NaN, NaN] : [-y / r2, x / r2]; }, test: "P_y = Q_x everywhere it is defined, but the domain has a hole: not conservative" },
  nonc: { name: "⟨x²y, y + 5⟩", F: (x, y) => [x * x * y, y + 5], test: "P_y = x², Q_x = 0: not conservative" },
  rot: { name: "⟨−y, x⟩", F: (x, y) => [-y, x], test: "P_y = −1, Q_x = 1: not conservative" },
};
const A: [number, number] = [-1.6, -0.6];
const B: [number, number] = [1.6, 1.0];
const BOX: [number, number, number, number] = [-2.6, 2.6, -2.2, 2.6];

function path(bend: number, wiggle: number): (t: number) => [number, number] {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const L = Math.hypot(dx, dy);
  const nx = -dy / L, ny = dx / L;
  return (t) => {
    const k = bend * Math.sin(Math.PI * t) + wiggle * Math.sin(3 * Math.PI * t) * 0.5;
    return [A[0] + t * dx + k * nx, A[1] + t * dy + k * ny];
  };
}

function work(F: V2, r: (t: number) => [number, number], n = 3000) {
  let w = 0;
  let prev = r(0);
  for (let i = 1; i <= n; i++) {
    const cur = r(i / n);
    const [u, v] = F((prev[0] + cur[0]) / 2, (prev[1] + cur[1]) / 2);
    const inc = u * (cur[0] - prev[0]) + v * (cur[1] - prev[1]);
    if (Number.isFinite(inc)) w += inc;
    prev = cur;
  }
  return w;
}

/** Two paths with the same ends: for a gradient field the work agrees and equals f(B) − f(A); for other fields it depends on the route. */
export function PathIndependence() {
  const [key, setKey] = useState<Key>("book");
  const [bend, setBend] = useState(1.2);
  const [wig, setWig] = useState(0);
  const D = FIELDS[key];
  const r1 = path(0, 0);
  const r2 = path(bend, wig);
  const w1 = work(D.F, r1);
  const w2 = work(D.F, r2);
  const pts = (r: (t: number) => [number, number]) => Array.from({ length: 201 }, (_, i) => r(i / 200));
  const levels = D.f ? niceLevels(D.f, BOX[0], BOX[1], BOX[2], BOX[3], 9) : [];
  return (
    <Viz label="Path independence">
      <Controls>
        <Choice label="field F" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FIELDS) as Key[]).map((k) => ({ value: k, label: FIELDS[k].name }))} />
        <Stepper label="bend of the second path" value={bend} min={-3} max={3} step={0.2} onChange={setBend} format={(b) => fmt(b, 1)} />
        <Stepper label="wiggle" value={wig} min={-2} max={2} step={0.25} onChange={setWig} format={(b) => fmt(b, 2)} />
      </Controls>
      <p className="mono-line">
        straight path: ∫ F · dr = {fmt(w1, 4)}; curved path: ∫ F · dr = <span className="hot">{fmt(w2, 4)}</span>; difference (the circulation round the loop) = {fmt(w2 - w1, 4)}
        {D.f ? <> ; f(B) − f(A) = {fmt(D.f(B[0], B[1]) - D.f(A[0], A[1]), 4)}</> : null}
      </p>
      <p className="mono-line">{D.test}</p>
      <Plot xmin={BOX[0]} xmax={BOX[1]} ymin={BOX[2]} ymax={BOX[3]} width={420} height={400} label={`Two paths from A to B in the field ${D.name}.`}>
        {(s) => (
          <>
            {D.f && levels.map((c, i) => <path key={i} d={segPath(levelSegments(D.f!, BOX[0], BOX[1], BOX[2], BOX[3], c, 80), s)} fill="none" stroke="var(--link)" strokeWidth={1} opacity={0.4} strokeDasharray="3 3" />)}
            <FieldArrows s={s} F={D.F} box={BOX} n={14} opacity={0.3} />
            <path d={"M" + pts(r1).map(([a, b]) => `${s.x(a)},${s.y(b)}`).join("L")} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="6 4" />
            <path d={"M" + pts(r2).map(([a, b]) => `${s.x(a)},${s.y(b)}`).join("L")} fill="none" stroke="var(--error)" strokeWidth={2.4} />
            <circle cx={s.x(0)} cy={s.y(0)} r={2.5} fill="currentColor" />
            <circle cx={s.x(A[0])} cy={s.y(A[1])} r={5} fill="var(--link)" />
            <circle cx={s.x(B[0])} cy={s.y(B[1])} r={5} fill="var(--link)" />
            <text x={s.x(A[0]) - 16} y={s.y(A[1]) + 16} fontSize={13} fill="currentColor">A</text>
            <text x={s.x(B[0]) + 8} y={s.y(B[1]) - 8} fontSize={13} fill="currentColor">B</text>
          </>
        )}
      </Plot>
      <Readout>{`Both paths run from A to B. For a gradient field the two works agree, whatever the bend or wiggle, and both equal f(B) − f(A): the dashed curves are level curves of f, and only where the path starts and ends counts. For a field that is not a gradient, changing the route changes the work, and the difference is the circulation round the closed loop formed by going out along one path and back along the other. The whirlpool is the instructive case: bend the path from one side of the origin to the other, and the work jumps by exactly 2π.`}</Readout>
    </Viz>
  );
}
