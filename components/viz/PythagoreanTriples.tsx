"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { Plot } from "./plot";

/** Primitive triples (2st, s² − t², s² + t²) for coprime s > t of opposite parity, drawn as lattice points (x, y) with x² + y² = z². */
export function PythagoreanTriples() {
  const [s0, setS] = useState(4);
  const [t0, setT] = useState(1);
  const s = Math.max(s0, 2);
  const t = Math.min(Math.max(t0, 1), s - 1);
  const Z = 200;
  const pts: { x: number; y: number; z: number }[] = [];
  for (let a = 2; a * a < Z; a++)
    for (let b = 1; b < a; b++)
      if ((a - b) % 2 === 1 && gcd(a, b) === 1) {
        const z = a * a + b * b;
        if (z <= Z) pts.push({ x: 2 * a * b, y: a * a - b * b, z });
      }
  const valid = (s - t) % 2 === 1 && gcd(s, t) === 1;
  const x = 2 * s * t;
  const y = s * s - t * t;
  const z = s * s + t * t;
  const g = gcd(gcd(x, y), z);
  const lim = Math.max(Z, x, y) + 10;
  return (
    <Viz label="primitive Pythagorean triples">
      <Controls>
        <Stepper label="s" value={s} min={2} max={12} onChange={setS} />
        <Stepper label="t" value={t} min={1} max={s - 1} onChange={setT} />
      </Controls>
      <Plot xmin={0} xmax={lim} ymin={0} ymax={lim} width={420} height={420} label="primitive triples as lattice points">
        {(sc) => (
          <g>
            {pts.map((p) => (
              <g key={`${p.x}-${p.y}`}>
                <circle cx={sc.x(p.x)} cy={sc.y(p.y)} r={2.6} fill="currentColor" opacity={0.6} />
                <circle cx={sc.x(p.y)} cy={sc.y(p.x)} r={2.6} fill="currentColor" opacity={0.25} />
              </g>
            ))}
            <line x1={sc.x(0)} y1={sc.y(0)} x2={sc.x(x)} y2={sc.y(y)} stroke="var(--link)" strokeWidth={2} />
            <line x1={sc.x(x)} y1={sc.y(0)} x2={sc.x(x)} y2={sc.y(y)} stroke="var(--link)" strokeDasharray="4 3" />
            <line x1={sc.x(0)} y1={sc.y(0)} x2={sc.x(x)} y2={sc.y(0)} stroke="var(--link)" strokeDasharray="4 3" />
            <circle cx={sc.x(x)} cy={sc.y(y)} r={5} fill="var(--link)" />
          </g>
        )}
      </Plot>
      <p className="mono-line">
        x = 2st = {x}, y = s² − t² = {y}, z = s² + t² = {z}; {x}² + {y}² = {x * x + y * y} = {z}²
      </p>
      <Readout>
        {valid
          ? `s = ${s} and t = ${t} are coprime and of opposite parity, so (${x}, ${y}, ${z}) is primitive. The inscribed circle has radius t(s − t) = ${t * (s - t)}, ${x % 3 === 0 ? "x" : "y"} is divisible by 3, x = ${x} is divisible by 4, and ${[x, y, z].find((v) => v % 5 === 0)} is divisible by 5. The dots are all ${pts.length} primitive triples with z ≤ ${Z} (paler dots swap x and y).`
          : `s = ${s} and t = ${t} ${gcd(s, t) > 1 ? `share the factor ${gcd(s, t)}` : "are both odd"}, so the triple (${x}, ${y}, ${z}) is not primitive: everything is divisible by ${g}, and it is ${g} times the primitive triple (${x / g}, ${y / g}, ${z / g}).`}
      </Readout>
    </Viz>
  );
}
