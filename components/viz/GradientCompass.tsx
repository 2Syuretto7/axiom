"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { grad, levelSegments, niceLevels, segPath, type F2 } from "./surface";

type Key = "quad" | "hills" | "bump" | "tilt";

const FNS: Record<Key, { name: string; f: F2 }> = {
  quad: { name: "f = x² − xy + 3y²", f: (x, y) => x * x - x * y + 3 * y * y },
  hills: { name: "f = 3 + sin x sin y", f: (x, y) => 3 + Math.sin(x) * Math.sin(y) },
  bump: { name: "f = 4e^(−(x² + 2y²)/3)", f: (x, y) => 4 * Math.exp(-(x * x + 2 * y * y) / 3) },
  tilt: { name: "f = x + y²/2", f: (x, y) => x + (y * y) / 2 },
};

/** The directional derivative is the gradient dotted with the direction: D_u f = |∇f| cos φ. */
export function GradientCompass() {
  const [key, setKey] = useState<Key>("quad");
  const [a, setA] = useState(-1);
  const [b, setB] = useState(0.5);
  const [deg, setDeg] = useState(30);
  const { f, name } = FNS[key];
  const R = 2.5;
  const [fx, fy] = grad(f, a, b);
  const g = Math.hypot(fx, fy);
  const th = (deg * Math.PI) / 180;
  const u: [number, number] = [Math.cos(th), Math.sin(th)];
  const Du = fx * u[0] + fy * u[1];
  const gradDeg = ((Math.atan2(fy, fx) * 180) / Math.PI + 360) % 360;
  const levels = niceLevels(f, -R, R, -R, R, 10);
  const scale = g > 0 ? Math.min(1.2, 1.2 / g) : 1;
  const D = (t: number) => fx * Math.cos(t) + fy * Math.sin(t);
  const rad = (d: number) => (d * Math.PI) / 180;
  return (
    <Viz label="Directional derivatives and the gradient">
      <Controls>
        <Choice label="function" value={key} onChange={(v) => setKey(v as Key)} options={(Object.keys(FNS) as Key[]).map((q) => ({ value: q, label: FNS[q].name }))} />
        <Stepper label="a" value={a} min={-2} max={2} step={0.25} onChange={setA} />
        <Stepper label="b" value={b} min={-2} max={2} step={0.25} onChange={setB} />
        <Stepper label="direction θ" value={deg} min={0} max={345} step={15} onChange={setDeg} format={(n) => `${n}°`} />
      </Controls>
      <p className="mono-line">
        ∇f({fmt(a)}, {fmt(b)}) = ⟨{fmt(fx)}, {fmt(fy)}⟩, |∇f| = {fmt(g)} at {fmt(gradDeg, 1)}°; u = ⟨{fmt(u[0])}, {fmt(u[1])}⟩; D<sub>u</sub>f = ∇f · u = <span className="hot">{fmt(Du)}</span>
      </p>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} height={360} label={`Contour map of ${name} with the gradient and a unit direction at (${a}, ${b}).`}>
        {(s) => (
          <>
            {levels.map((L) => (
              <path key={L} d={segPath(levelSegments(f, -R, R, -R, R, L, 90), s)} stroke="var(--link)" strokeWidth={1} opacity={0.5} fill="none" />
            ))}
            <path d={segPath(levelSegments(f, -R, R, -R, R, f(a, b), 120), s)} stroke="var(--link)" strokeWidth={2.2} fill="none" />
            <Arrow s={s} x0={a} y0={b} x1={a + scale * fx} y1={b + scale * fy} color="var(--error)" />
            <Arrow s={s} x0={a} y0={b} x1={a + u[0]} y1={b + u[1]} color="currentColor" />
            <Arrow s={s} x0={a} y0={b} x1={a + scale * Du * u[0]} y1={b + scale * Du * u[1]} color="var(--success)" width={4} />
            <circle cx={s.x(a)} cy={s.y(b)} r={4.5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Plot xmin={0} xmax={2 * Math.PI} ymin={-Math.max(1, g) * 1.2} ymax={Math.max(1, g) * 1.2} width={360} height={190} label="The directional derivative as a function of the direction angle, in radians.">
        {(s) => (
          <>
            <path d={curve(D, 0, 2 * Math.PI, s, 360)} stroke="var(--success)" strokeWidth={2} fill="none" />
            <line x1={s.x(rad(gradDeg))} x2={s.x(rad(gradDeg))} y1={s.y(-g * 1.2)} y2={s.y(g * 1.2)} stroke="var(--error)" strokeDasharray="4 4" />
            <circle cx={s.x(th)} cy={s.y(Du)} r={4.5} fill="var(--success)" />
          </>
        )}
      </Plot>
      <Readout>{`Top: the contour map with the level curve through the point drawn thicker. Red: the gradient ∇f (scaled to fit). Black: a unit direction u at angle θ. Green: the rate D_u f, drawn along u. Bottom: D_u f against θ (in radians, 0 to 2π), a pure cosine wave |∇f| cos φ, where φ is the angle between u and ∇f. It peaks, at |∇f|, exactly when u points along the gradient (red dashed line), is most negative pointing the opposite way, and is zero when u is tangent to the level curve, which is why the gradient is always perpendicular to the contours.`}</Readout>
    </Viz>
  );
}
