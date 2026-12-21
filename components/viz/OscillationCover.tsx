"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/** Munkres section 11 (Theorem 11.2) for Thomae's function f(p/q) = 1/q on [0, 1]: its oscillation at a point is f there, so the points where the oscillation is at least 1/m are the finitely many p/q with q ≤ m. Cover them by short intervals; elsewhere f varies by less than 1/m. The upper sum is at most (number of points) × width + 1/m, while every lower sum is 0. */
export function OscillationCover() {
  const [m, setM] = useState(5);
  const [w1000, setW] = useState(20);
  const w = w1000 / 1000;
  const dots: { x: number; y: number }[] = [];
  for (let q = 1; q <= 30; q++) for (let p = 1; p <= q; p++) if (gcd(p, q) === 1) dots.push({ x: p / q, y: 1 / q });
  const bad = dots.filter((d) => d.y >= 1 / m - 1e-12);
  const N = bad.length;
  const bound = N * w + 1 / m;
  return (
    <Viz label="Covering the points of large oscillation">
      <Controls>
        <Stepper label="threshold 1/m, m" value={m} min={1} max={20} onChange={setM} />
        <Stepper label="interval width" value={w1000} min={1} max={60} onChange={setW} format={(v) => fmt(v / 1000, 3)} />
      </Controls>
      <Plot xmin={-0.02} xmax={1.02} ymin={0} ymax={1.05} width={380} height={260} label={`Thomae's function on [0, 1]. The ${N} points with value at least 1/${m} are covered by intervals of width ${fmt(w, 3)}.`}>
        {(s) => (
          <>
            {bad.map((d, i) => (
              <rect key={`r${i}`} x={s.x(d.x - w / 2)} y={s.y(1.05)} width={s.x(w) - s.x(0)} height={s.y(0) - s.y(1.05)} fill="var(--link)" opacity={0.18} />
            ))}
            <line x1={s.x(0)} x2={s.x(1)} y1={s.y(1 / m)} y2={s.y(1 / m)} stroke="var(--error)" strokeDasharray="5 4" />
            {dots.map((d, i) => (
              <circle key={i} cx={s.x(d.x)} cy={s.y(d.y)} r={d.y >= 1 / m - 1e-12 ? 3.5 : 1.8} fill={d.y >= 1 / m - 1e-12 ? "var(--error)" : "currentColor"} opacity={d.y >= 1 / m - 1e-12 ? 1 : 0.6} />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`Oscillation at least 1/${m} occurs at the ${N} points p/q with q ≤ ${m}. Covering them by intervals of total length at most ${fmt(N * w, 3)}, where M − m ≤ 1, and using pieces elsewhere on which M − m < 1/${m}, gives U − L ≤ ${fmt(N * w, 3)} + ${fmt(1 / m, 3)} = ${fmt(bound, 3)}. Increase m and shrink the width: U − L tends to 0, although f is discontinuous at every rational.`}</Readout>
    </Viz>
  );
}
