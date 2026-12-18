"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type V = [number, number];
type Key = "circle" | "folium" | "lemniscate";
const CURVES: Record<Key, { name: string; p: (t: number) => V; t0: number; t1: number; grad: (x: number, y: number) => V; box: [number, number, number, number] }> = {
  circle: { name: "x² + y² = 1", p: (t) => [Math.cos(t), Math.sin(t)], t0: 0, t1: 2 * Math.PI, grad: (x, y) => [2 * x, 2 * y], box: [-1.6, 1.6, -1.6, 1.6] },
  folium: { name: "x³ + y³ = 3xy", p: (t) => [(3 * t) / (1 + t ** 3), (3 * t * t) / (1 + t ** 3)], t0: -0.6, t1: 6, grad: (x, y) => [3 * x * x - 3 * y, 3 * y * y - 3 * x], box: [-1.2, 2.2, -1.2, 2.2] },
  lemniscate: { name: "(x² + y²)² = 2(x² − y²)", p: (t) => [(Math.SQRT2 * Math.cos(t)) / (1 + Math.sin(t) ** 2), (Math.SQRT2 * Math.sin(t) * Math.cos(t)) / (1 + Math.sin(t) ** 2)], t0: 0, t1: 2 * Math.PI, grad: (x, y) => [4 * x * (x * x + y * y) - 4 * x, 4 * y * (x * x + y * y) + 4 * y], box: [-1.8, 1.8, -1.8, 1.8] },
};

const N = 600;

/** The implicit function theorem: where D₂F ≠ 0, the curve F(x, y) = 0 is the graph of a function y = f(x) inside a small enough box. */
export function ImplicitWindow() {
  const [key, setKey] = useState<Key>("circle");
  const [i, setI] = useState(60);
  const [w10, setW10] = useState(4);
  const C = CURVES[key];
  const pts: V[] = Array.from({ length: N + 1 }, (_, k) => C.p(C.t0 + ((C.t1 - C.t0) * k) / N));
  const idx = Math.round((i / 100) * N);
  const [a, b] = pts[idx];
  const [Fx, Fy] = C.grad(a, b);
  const w = w10 / 10;
  const inBox = (p: V) => Math.abs(p[0] - a) < w && Math.abs(p[1] - b) < w;
  // Runs of consecutive sample points inside the box.
  let runs = 0;
  let mono = true;
  let prevIn = false;
  let dir = 0;
  for (let k = 0; k <= N; k++) {
    const inside = inBox(pts[k]);
    if (inside && !prevIn) {
      runs++;
      dir = 0;
    }
    if (inside && prevIn) {
      const dx = pts[k][0] - pts[k - 1][0];
      if (Math.abs(dx) > 1e-9) {
        const s = Math.sign(dx);
        if (dir === 0) dir = s;
        else if (s !== dir) mono = false;
      }
    }
    prevIn = inside;
  }
  const isGraph = runs === 1 && mono;
  const slope = Math.abs(Fy) > 1e-9 ? -Fx / Fy : Infinity;
  const [x0, x1, y0, y1] = C.box;
  return (
    <Viz label="Where an equation defines y as a function of x">
      <Controls>
        <Choice<Key> label="Curve" value={key} onChange={setKey} options={(Object.keys(CURVES) as Key[]).map((k) => ({ value: k, label: CURVES[k].name }))} />
        <Stepper label="point along the curve" value={i} min={0} max={100} onChange={setI} />
        <Stepper label="box half-width" value={w10} min={1} max={10} onChange={setW10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={x0} xmax={x1} ymin={y0} ymax={y1} width={360} height={360} label={`The curve ${C.name}, the point (${fmt(a, 3)}, ${fmt(b, 3)}) and a box of half-width ${fmt(w, 1)} around it, inside which the curve ${isGraph ? "is" : "is not"} the graph of a function of x.`}>
        {(s) => (
          <>
            <rect x={s.x(a - w).toFixed(1)} y={s.y(b + w).toFixed(1)} width={(s.x(a + w) - s.x(a - w)).toFixed(1)} height={(s.y(b - w) - s.y(b + w)).toFixed(1)} fill={isGraph ? "var(--success)" : "var(--error)"} opacity={0.15} />
            <path d={pts.map(([x, y], k) => `${k && Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]) < 0.5 ? "L" : "M"} ${s.x(x).toFixed(1)} ${s.y(y).toFixed(1)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
            {Number.isFinite(slope) && <line x1={s.x(a - 0.8).toFixed(1)} y1={s.y(b - 0.8 * slope).toFixed(1)} x2={s.x(a + 0.8).toFixed(1)} y2={s.y(b + 0.8 * slope).toFixed(1)} stroke="currentColor" strokeDasharray="5 4" opacity={0.6} />}
            <circle cx={s.x(a)} cy={s.y(b)} r={5} fill="currentColor" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        (a, b) = ({fmt(a, 3)}, {fmt(b, 3)}) · D₁F = {fmt(Fx, 3)} · D₂F = {fmt(Fy, 3)} · f′(a) = −D₁F/D₂F = {Number.isFinite(slope) ? fmt(slope, 4) : "undefined"}
      </p>
      <Readout>
        {isGraph
          ? `Inside this box the curve is the graph of a single function y = f(x), with slope −D₁F/D₂F = ${Number.isFinite(slope) ? fmt(slope, 4) : "∞"} at the point. The theorem promises such a box whenever D₂F ≠ 0; it does not say how big.`
          : Math.abs(Fy) < 0.15
            ? `Here D₂F is (nearly) 0: the tangent is vertical or the curve crosses itself, and no box, however small, makes the curve a graph over x. Shrink the box to check.`
            : `This box is too big: it catches a second piece of the curve, or a turn. Shrink it; since D₂F ≠ 0, a small enough box always works.`}
      </Readout>
    </Viz>
  );
}
