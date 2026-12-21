"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

/** Hubbard section 3.8: in adapted coordinates a surface is Z = ½(aX² + 2bXY + cY²) + higher order terms. The normal section in the direction at angle θ has curvature k(θ) = a cos²θ + 2b cos θ sin θ + c sin²θ; its largest and smallest values are the principal curvatures, the eigenvalues of [[a, b], [b, c]], whose product is the Gaussian curvature and whose mean is the mean curvature. */
export function NormalCurvature() {
  const [a10, setA] = useState(10);
  const [b10, setB] = useState(5);
  const [c10, setC] = useState(-5);
  const [deg, setDeg] = useState(30);
  const a = a10 / 10;
  const b = b10 / 10;
  const c = c10 / 10;
  const th = (deg * Math.PI) / 180;
  const k = (t: number) => a * Math.cos(t) ** 2 + 2 * b * Math.cos(t) * Math.sin(t) + c * Math.sin(t) ** 2;
  const mean = (a + c) / 2;
  const rad = Math.sqrt(((a - c) / 2) ** 2 + b * b);
  const k1 = mean + rad;
  const k2 = mean - rad;
  const t1 = 0.5 * Math.atan2(2 * b, a - c);
  const K = a * c - b * b;
  const kind = K > 1e-9 ? "elliptic: the surface lies on one side of its tangent plane near the point" : K < -1e-9 ? "hyperbolic: a saddle, crossing its tangent plane along two directions where k(θ) = 0" : "parabolic: one principal curvature is zero";
  const toDeg = (t: number) => ((((t * 180) / Math.PI) % 180) + 180) % 180;
  return (
    <Viz label="Curvature of the normal sections of a surface">
      <Controls>
        <Stepper label="a" value={a10} min={-20} max={20} onChange={setA} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="b" value={b10} min={-20} max={20} onChange={setB} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="c" value={c10} min={-20} max={20} onChange={setC} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="direction θ" value={deg} min={0} max={180} step={5} onChange={setDeg} format={(v) => `${v}°`} />
      </Controls>
      <Plot xmin={0} xmax={Math.PI} ymin={-4.2} ymax={4.2} width={380} height={240} label={`The normal curvature k(θ) for θ from 0 to 180 degrees, for the surface Z = ½(${fmt(a, 1)}X² + 2·${fmt(b, 1)}XY + ${fmt(c, 1)}Y²), with the current direction marked.`}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(Math.PI)} y1={s.y(0)} y2={s.y(0)} stroke="currentColor" opacity={0.35} />
            {[k1, k2].map((v, i) => (
              <line key={i} x1={s.x(0)} x2={s.x(Math.PI)} y1={s.y(v)} y2={s.y(v)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />
            ))}
            <path d={curve(k, 0, Math.PI, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <line x1={s.x(th)} x2={s.x(th)} y1={s.y(-4.2)} y2={s.y(4.2)} stroke="var(--error)" opacity={0.6} />
            <circle cx={s.x(th)} cy={s.y(k(th))} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        {`k(${deg}°) = ${fmt(k(th), 3)}. Principal curvatures ${fmt(k1, 3)} at ${fmt(toDeg(t1), 0)}° and ${fmt(k2, 3)} at ${fmt(toDeg(t1 + Math.PI / 2), 0)}° (dashed lines), always perpendicular. Gaussian curvature K = ac − b² = ${fmt(K, 3)}, mean curvature H = (a + c)/2 = ${fmt(mean, 3)}. The point is ${kind}.`}
      </Readout>
    </Viz>
  );
}
