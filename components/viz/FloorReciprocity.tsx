"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** Σ_{0≤k<m} ⌊nk/m⌋ counts lattice points under the diagonal of an m × n box, column by column; Σ_{0≤k<n} ⌊mk/n⌋ counts the same kind of points row by row. */
export function FloorReciprocity() {
  const [m, setM] = useState(7);
  const [n, setN] = useState(4);
  const d = gcd(m, n);
  const cols = Array.from({ length: m }, (_, k) => Math.floor((n * k) / m));
  const rows = Array.from({ length: n }, (_, k) => Math.floor((m * k) / n));
  const S1 = cols.reduce((s, x) => s + x, 0);
  const S2 = rows.reduce((s, x) => s + x, 0);
  const formula = ((m - 1) * (n - 1)) / 2 + (d - 1) / 2;
  const cell = Math.min(36, Math.floor(420 / Math.max(m, n)));
  const W = m * cell + 40;
  const H = n * cell + 40;
  const X = (x: number) => 20 + x * cell;
  const Y = (y: number) => H - 20 - y * cell;
  const below: [number, number][] = [];
  for (let x = 1; x < m; x++) for (let y = 1; y < n; y++) if (y * m < n * x) below.push([x, y]);
  const onLine: [number, number][] = [];
  for (let x = 1; x < m; x++) if ((n * x) % m === 0) onLine.push([x, (n * x) / m]);
  return (
    <Viz label="the reciprocity law for floor sums">
      <Controls>
        <Stepper label="m" value={m} min={1} max={14} onChange={setM} />
        <Stepper label="n" value={n} min={1} max={14} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`an ${m} by ${n} box with its diagonal and lattice points`} style={{ width: "100%", maxWidth: W }}>
        <rect x={X(0)} y={Y(n)} width={m * cell} height={n * cell} fill="none" stroke="currentColor" opacity={0.5} />
        <line x1={X(0)} y1={Y(0)} x2={X(m)} y2={Y(n)} stroke="var(--link)" strokeWidth={2} />
        {Array.from({ length: m - 1 }, (_, i) => i + 1).flatMap((x) =>
          Array.from({ length: n - 1 }, (_, j) => j + 1).map((y) => <circle key={`${x},${y}`} cx={X(x)} cy={Y(y)} r={2} fill="currentColor" opacity={0.25} />),
        )}
        {below.map(([x, y]) => (
          <circle key={`b${x},${y}`} cx={X(x)} cy={Y(y)} r={4} fill="currentColor" />
        ))}
        {onLine.map(([x, y]) => (
          <circle key={`o${x},${y}`} cx={X(x)} cy={Y(y)} r={5} fill="var(--link)" />
        ))}
      </svg>
      <p className="mono-line">by columns: Σ⌊{n}k/{m}⌋ = {cols.join(" + ")} = {S1}</p>
      <p className="mono-line">by rows: Σ⌊{m}k/{n}⌋ = {rows.join(" + ")} = {S2}</p>
      <Readout>
        {`Both sums are ${S1}${S1 === S2 ? "" : " (mismatch!)"}. Column k of the first sum counts the interior points on or below the diagonal (dark), and row k of the second counts those on or above it. Turning the box half a turn swaps above and below, so the ${(m - 1) * (n - 1)} interior points split evenly, apart from the ${d - 1} on the diagonal (highlighted), which count in both. So each sum is (m − 1)(n − 1)/2 + (d − 1)/2 = ${formula}, with d = gcd(${m}, ${n}) = ${d}.`}
      </Readout>
    </Viz>
  );
}
