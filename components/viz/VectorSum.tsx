"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt, type Scale } from "./plot";

export function Arrow({ s, x0, y0, x1, y1, color, width = 2.4, dash }: { s: Scale; x0: number; y0: number; x1: number; y1: number; color: string; width?: number; dash?: string }) {
  const X0 = s.x(x0);
  const Y0 = s.y(y0);
  const X1 = s.x(x1);
  const Y1 = s.y(y1);
  const L = Math.hypot(X1 - X0, Y1 - Y0);
  if (L < 1) return null;
  const ux = (X1 - X0) / L;
  const uy = (Y1 - Y0) / L;
  const h = Math.min(10, L / 2);
  const p1 = `${X1 - h * ux + 0.5 * h * uy},${Y1 - h * uy - 0.5 * h * ux}`;
  const p2 = `${X1 - h * ux - 0.5 * h * uy},${Y1 - h * uy + 0.5 * h * ux}`;
  return (
    <g>
      <line x1={X0} y1={Y0} x2={X1 - 0.8 * h * ux} y2={Y1 - 0.8 * h * uy} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={`${X1},${Y1} ${p1} ${p2}`} fill={color} />
    </g>
  );
}

/** The linear combination a v + b w, built by the triangle (tip to tail) and parallelogram rules. */
export function VectorSum() {
  const [vx, setVx] = useState(3);
  const [vy, setVy] = useState(1);
  const [wx, setWx] = useState(1);
  const [wy, setWy] = useState(2);
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const A = a / 2;
  const B = b / 2;
  const px = A * vx;
  const py = A * vy;
  const qx = B * wx;
  const qy = B * wy;
  const rx = px + qx;
  const ry = py + qy;
  const nv = Math.hypot(px, py);
  const nw = Math.hypot(qx, qy);
  const nr = Math.hypot(rx, ry);
  const det = vx * wy - vy * wx;
  const half = (n: number) => fmt(n / 2, 1);
  return (
    <Viz label="Adding and scaling vectors">
      <Controls>
        <Stepper label="v₁" value={vx} min={-5} max={5} onChange={setVx} />
        <Stepper label="v₂" value={vy} min={-5} max={5} onChange={setVy} />
        <Stepper label="w₁" value={wx} min={-5} max={5} onChange={setWx} />
        <Stepper label="w₂" value={wy} min={-5} max={5} onChange={setWy} />
        <Stepper label="a" value={a} min={-6} max={6} onChange={setA} format={half} />
        <Stepper label="b" value={b} min={-6} max={6} onChange={setB} format={half} />
      </Controls>
      <p className="mono-line">
        {fmt(A, 1)}⟨{vx}, {vy}⟩ + {fmt(B, 1)}⟨{wx}, {wy}⟩ = <span className="hot">⟨{fmt(rx, 2)}, {fmt(ry, 2)}⟩</span>
      </p>
      <p className="mono-line">
        ‖av + bw‖ = {fmt(nr, 3)} ≤ ‖av‖ + ‖bw‖ = {fmt(nv, 3)} + {fmt(nw, 3)} = {fmt(nv + nw, 3)}
      </p>
      <Plot xmin={-10} xmax={10} ymin={-8} ymax={8} width={480} height={390} label={`The vectors ${fmt(A, 1)}v (blue) and ${fmt(B, 1)}w (green) and their sum (red), drawn tip to tail and as a parallelogram.`}>
        {(s) => (
          <>
            <line x1={s.x(px)} y1={s.y(py)} x2={s.x(rx)} y2={s.y(ry)} stroke="var(--success)" opacity={0.35} strokeDasharray="4 4" />
            <line x1={s.x(qx)} y1={s.y(qy)} x2={s.x(rx)} y2={s.y(ry)} stroke="var(--link)" opacity={0.35} strokeDasharray="4 4" />
            <Arrow s={s} x0={0} y0={0} x1={vx} y1={vy} color="currentColor" width={1.2} />
            <Arrow s={s} x0={0} y0={0} x1={wx} y1={wy} color="currentColor" width={1.2} />
            <Arrow s={s} x0={0} y0={0} x1={qx} y1={qy} color="var(--success)" width={1.4} dash="3 3" />
            <Arrow s={s} x0={0} y0={0} x1={px} y1={py} color="var(--link)" />
            <Arrow s={s} x0={px} y0={py} x1={rx} y1={ry} color="var(--success)" />
            <Arrow s={s} x0={0} y0={0} x1={rx} y1={ry} color="var(--error)" width={2.8} />
          </>
        )}
      </Plot>
      <Readout>
        {`Thin black arrows: v and w themselves. Blue: av. Green: bw, drawn from the tip of av (and, dashed, from the origin). Red: the sum, the diagonal of the parallelogram. Equality in the triangle inequality happens only when av and bw point the same way. ${det !== 0 ? `Since v₁w₂ − v₂w₁ = ${det} ≠ 0, v and w are not parallel, and every vector in the plane is av + bw for exactly one pair a, b.` : "Now v and w are parallel (v₁w₂ − v₂w₁ = 0), and every combination av + bw lies on one line."}`}
      </Readout>
    </Viz>
  );
}
