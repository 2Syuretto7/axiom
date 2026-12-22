"use client";

import { useState } from "react";
import { Controls, gcd, Readout, Stepper, Viz } from "./parts";

const m = (n: number) => String(n).replace("-", "−");

/** β = s + ti and the rational point β/β̄ of the unit circle: Hilbert's Theorem 90 for ℚ(i)/ℚ. */
export function HilbertCircle() {
  const [s, setS] = useState(2);
  const [t, setT] = useState(1);
  const R = 120;
  const n = s * s + t * t;
  const x = s * s - t * t;
  const y = 2 * s * t;
  const g = gcd(gcd(x, y), n);
  const [p, q, r] = [x / g, y / g, n / g];
  const px = (v: number) => (160 + R * v).toFixed(2);
  const py = (v: number) => (150 - R * v).toFixed(2);
  const len = Math.sqrt(n);
  const dots: [number, number][] = [];
  for (let a = 0; a <= 6; a++) for (let b = -6; b <= 6; b++) if ((a > 0 || b === 1) && gcd(a, b) === 1) dots.push([(a * a - b * b) / (a * a + b * b), (2 * a * b) / (a * a + b * b)]);
  return (
    <Viz label="rational points of the circle">
      <Controls>
        <Stepper label="s" value={s} min={1} max={6} onChange={setS} />
        <Stepper label="t" value={t} min={-6} max={6} onChange={setT} format={m} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <svg viewBox="0 0 320 300" role="img" aria-label="unit circle with rational points" style={{ width: "100%", maxWidth: 380 }}>
          <circle cx={160} cy={150} r={R} fill="none" stroke="currentColor" opacity={0.6} />
          <line x1={20} x2={300} y1={150} y2={150} stroke="currentColor" opacity={0.3} />
          <line x1={160} x2={160} y1={10} y2={290} stroke="currentColor" opacity={0.3} />
          {dots.map(([a, b]) => (
            <circle key={`${a},${b}`} cx={px(a)} cy={py(b)} r={2.2} fill="currentColor" opacity={0.5} />
          ))}
          <line x1={160} y1={150} x2={px(s / len)} y2={py(t / len)} stroke="var(--link)" strokeWidth={2} />
          <line x1={160} y1={150} x2={px(x / n)} y2={py(y / n)} stroke="var(--error)" strokeWidth={2} />
          <circle cx={px(x / n)} cy={py(y / n)} r={5} fill="var(--error)" />
          <text x={px((1.13 * s) / len)} y={py((1.13 * t) / len)} fontSize={13} textAnchor="middle" fill="var(--link)">
            β
          </text>
        </svg>
      </div>
      <Readout>
        β = {s} {t < 0 ? "−" : "+"} {Math.abs(t) === 1 ? "" : Math.abs(t)}i has the direction of the blue line. β/β̄ = ({m(p)} {q < 0 ? "−" : "+"} {Math.abs(q)}i)/{r}, the red point, at twice the angle, has norm 1.{" "}
        {p !== 0 && q !== 0 ? `Multiplied by ${r}: ${Math.abs(p)}² + ${Math.abs(q)}² = ${r}².` : ""} The small dots are the points for all s and t up to 6.
      </Readout>
    </Viz>
  );
}
