"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "lin" | "sq" | "eq" | "decay";
type Eq = { name: string; f: (x: number, y: number) => number; x0: number; x1: number; ymin: number; ymax: number; note: string };
const EQS: Record<Key, Eq> = {
  lin: { name: "y′ = 3x + 2y − 4", f: (x, y) => 3 * x + 2 * y - 4, x0: 0, x1: 2, ymin: -3, ymax: 3, note: "Exact solutions are y = −3x/2 + 5/4 + Ce^(2x). Solutions spread apart as x grows, so Euler's small errors get amplified." },
  sq: { name: "y′ = x² − y²", f: (x, y) => x * x - y * y, x0: -1, x1: 2.5, ymin: -1.5, ymax: 3, note: "No formula solves this equation, but the field shows every solution being drawn towards the lines y = ±x, and Euler's method follows it." },
  eq: { name: "y′ = (x − 3)(y² − 4)", f: (x, y) => (x - 3) * (y * y - 4), x0: 0, x1: 6, ymin: -4, ymax: 4, note: "The horizontal lines y = 2 and y = −2 are equilibrium solutions; no other solution can cross them. For x > 3, y = −2 attracts and y = 2 repels." },
  decay: { name: "y′ = −2y", f: (_x, y) => -2 * y, x0: 0, x1: 6, ymin: -3, ymax: 3, note: "Every solution decays to the stable equilibrium y = 0. But with step h, Euler multiplies by 1 − 2h at each step: for h > 1 that factor is below −1, and the approximation oscillates and explodes." },
};
const HS = [1.5, 1, 0.5, 0.25, 0.1, 0.05];

function rk4(f: (x: number, y: number) => number, x0: number, y0: number, x1: number, n: number) {
  const h = (x1 - x0) / n;
  const out: [number, number][] = [[x0, y0]];
  let x = x0, y = y0;
  for (let i = 0; i < n; i++) {
    const k1 = f(x, y), k2 = f(x + h / 2, y + (h * k1) / 2), k3 = f(x + h / 2, y + (h * k2) / 2), k4 = f(x + h, y + h * k3);
    y += (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    x += h;
    if (!Number.isFinite(y) || Math.abs(y) > 1e3) break;
    out.push([x, y]);
  }
  return out;
}

/** A direction field with Euler's method laid over it, compared with an accurate solution through the same starting point. */
export function DirectionField() {
  const [key, setKey] = useState<Key>("lin");
  const [y0i, setY0i] = useState(8);
  const [hi, setHi] = useState(3);
  const E = EQS[key];
  const y0 = E.ymin + ((E.ymax - E.ymin) * y0i) / 16;
  const h = HS[hi];
  const steps = Math.round((E.x1 - E.x0) / h);
  const eul: [number, number][] = [[E.x0, y0]];
  let x = E.x0, y = y0;
  for (let i = 0; i < steps; i++) { y += h * E.f(x, y); x += h; eul.push([x, y]); if (Math.abs(y) > 1e4) break; }
  const acc = rk4(E.f, E.x0, y0, E.x1, 2000);
  const last = eul[eul.length - 1];
  const accLast = acc[acc.length - 1];
  const nx = 22, ny = 16;
  const dx = (E.x1 - E.x0) / nx, dy = (E.ymax - E.ymin) / ny;
  return (
    <Viz label="direction field and Euler's method">
      <Controls>
        <Choice label="Equation" value={key} onChange={setKey} options={(Object.keys(EQS) as Key[]).map((k) => ({ value: k, label: EQS[k].name }))} />
        <Stepper label="y at the start" value={y0i} min={0} max={16} onChange={setY0i} format={(i) => fmt(E.ymin + ((E.ymax - E.ymin) * i) / 16, 3)} />
        <Stepper label="step h" value={hi} min={0} max={HS.length - 1} onChange={setHi} format={(i) => String(HS[i])} />
      </Controls>
      <p className="mono-line">
        start ({fmt(E.x0, 2)}, {fmt(y0, 3)}) · <span style={{ color: "var(--error)" }}>Euler with h = {h}: y({fmt(last[0], 2)}) ≈ {Math.abs(last[1]) > 1e4 ? "blows up" : fmt(last[1], 4)}</span> · <span className="hot">accurate: y({fmt(accLast[0], 2)}) = {fmt(accLast[1], 4)}</span>
      </p>
      <Plot xmin={E.x0} xmax={E.x1} ymin={E.ymin} ymax={E.ymax} width={520} height={340} label={`Direction field of ${E.name}, with an Euler polygon and an accurate solution from the chosen starting point.`}>
        {(s) => {
          const segs: string[] = [];
          for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
            const px = E.x0 + i * dx, py = E.ymin + j * dy;
            const m = E.f(px, py);
            const sx = s.x(px), sy = s.y(py);
            const ux = s.x(px + 1) - s.x(px), uy = s.y(py + m) - s.y(py);
            const len = Math.hypot(ux, uy) || 1;
            const L = 7;
            segs.push(`M${sx - (L * ux) / len},${sy - (L * uy) / len}L${sx + (L * ux) / len},${sy + (L * uy) / len}`);
          }
          const clip = (v: number) => Math.max(E.ymin - 5, Math.min(E.ymax + 5, v));
          return (
            <>
              <path d={segs.join("")} stroke="currentColor" strokeWidth={1} opacity={0.4} />
              <path d={"M" + acc.map(([a, b]) => `${s.x(a)},${s.y(clip(b))}`).join("L")} fill="none" stroke="var(--link)" strokeWidth={2.6} />
              <path d={"M" + eul.map(([a, b]) => `${s.x(a)},${s.y(clip(b))}`).join("L")} fill="none" stroke="var(--error)" strokeWidth={2} />
              {eul.map(([a, b], i) => (Math.abs(b) < 50 ? <circle key={i} cx={s.x(a)} cy={s.y(clip(b))} r={2.6} fill="var(--error)" /> : null))}
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Each short segment has the slope f(x, y) that the equation prescribes at its centre; a solution curve is tangent to the segments everywhere it goes. Euler's method (red) walks along the tangent for a step h, then re-reads the slope. The blue curve is an accurate solution. Halve h and the Euler error at the end roughly halves: the method is first order. ${E.note}`}
      </Readout>
    </Viz>
  );
}
