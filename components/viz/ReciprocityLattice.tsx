"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23];

/** Eisenstein's proof: the ((p−1)/2)((q−1)/2) lattice points in the rectangle split along the diagonal into Σ[kq/p] below and Σ[jp/q] above. */
export function ReciprocityLattice() {
  const [i, setI] = useState(2);
  const [j, setJ] = useState(3);
  const p = PRIMES[i];
  const q = PRIMES[j === i ? (j + 1) % PRIMES.length : j];
  const hp = (p - 1) / 2;
  const hq = (q - 1) / 2;
  const W = 360;
  const H = 360;
  const pad = 28;
  const sx = (W - 2 * pad) / (p / 2);
  const sy = (H - 2 * pad) / (q / 2);
  const s = Math.min(sx, sy);
  const X = (x: number) => pad + x * s;
  const Y = (y: number) => H - pad - y * s;
  let below = 0;
  let above = 0;
  const pts: { x: number; y: number; b: boolean }[] = [];
  for (let x = 1; x <= hp; x++)
    for (let y = 1; y <= hq; y++) {
      const b = p * y < q * x;
      if (b) below++;
      else above++;
      pts.push({ x, y, b });
    }
  const total = hp * hq;
  const sign = (n: number) => (n % 2 === 0 ? "+1" : "−1");
  return (
    <Viz label="Eisenstein's lattice-point proof">
      <Controls>
        <Stepper label="p" value={i} min={0} max={PRIMES.length - 1} onChange={setI} format={(v) => String(PRIMES[v])} />
        <Stepper label="q" value={j} min={0} max={PRIMES.length - 1} onChange={setJ} format={() => String(q)} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Lattice points in the rectangle with corners 0 and (${p}/2, ${q}/2)`} style={{ width: "100%", maxWidth: W }}>
        <rect x={X(0)} y={Y(q / 2)} width={(p / 2) * s} height={(q / 2) * s} fill="none" stroke="currentColor" opacity={0.5} />
        <line x1={X(0)} y1={Y(0)} x2={X(p / 2)} y2={Y(q / 2)} stroke="currentColor" />
        {pts.map((pt) => (
          <circle key={`${pt.x},${pt.y}`} cx={X(pt.x)} cy={Y(pt.y)} r={Math.max(2, Math.min(5, s / 5))} fill={pt.b ? "var(--link)" : "currentColor"} opacity={pt.b ? 1 : 0.5} />
        ))}
        <text x={X(p / 2)} y={Y(0) + 16} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
          {p}/2
        </text>
        <text x={X(0) - 6} y={Y(q / 2) + 4} fontSize={11} textAnchor="end" fill="currentColor" opacity={0.7}>
          {q}/2
        </text>
      </svg>
      <Readout>
        {`The rectangle holds ${hp} × ${hq} = ${total} lattice points, none on the diagonal py = qx. Below it: Σ [k·${q}/${p}] = ${below} points, so (${q}/${p}) = (−1)^${below} = ${sign(below)}. Above it: Σ [j·${p}/${q}] = ${above}, so (${p}/${q}) = (−1)^${above} = ${sign(above)}. The product is (−1)^${total} = ${sign(total)}, ${total % 2 === 0 ? `since at least one of ${p}, ${q} is 1 mod 4` : `since both ${p} and ${q} are 3 mod 4`}.`}
      </Readout>
    </Viz>
  );
}
