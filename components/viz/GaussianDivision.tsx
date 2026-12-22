"use client";

import { useState } from "react";
import { type Z2, norm, show, signed, times } from "./quadratic";
import { Act, r1 } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

const i = (z: Z2) => show(z, "i");
/** Rounds halves towards 0, as the lesson does with 85/(1 + 13i). */
const near = (x: number) => Math.sign(x) * Math.ceil(Math.abs(x) - 0.5) + 0;

/** Dummit and Foote 8.1: dividing Gaussian integers by looking for the nearest multiple of β. */
export function GaussianDivision() {
  const [pair, setPair] = useState<[Z2, Z2]>([[7, 3], [2, 1]]);
  const [log, setLog] = useState<string[]>([]);
  const [a, b] = pair;
  const N = norm(b, -1);
  const [u, v] = N ? times(a, [b[0], -b[1]], -1) : [0, 0];
  const q: Z2 = N ? [near(u / N), near(v / N)] : [0, 0];
  const qb = times(q, b, -1);
  const r: Z2 = [a[0] - qb[0], a[1] - qb[1]];
  const s = Math.min(34, 150 / Math.max(1, Math.sqrt(norm(a, -1)) * 0.75, Math.sqrt(N) * 1.4));
  // Centre the picture on the multiple that was found.
  const X = (z: Z2) => r1(180 + s * (z[0] - qb[0]));
  const Y = (z: Z2) => r1(170 - s * (z[1] - qb[1]));
  const set = (k: 0 | 1, c: 0 | 1, x: number) => {
    setPair((p) => p.map((z, m) => (m === k ? z.map((w, n) => (n === c ? x : w)) : z)) as [Z2, Z2]);
    setLog([]);
  };
  const corner = (m: number, n: number): Z2 => times([q[0] + m, q[1] + n], b, -1);
  return (
    <Viz label="dividing Gaussian integers">
      <Controls>
        <Stepper label="a" value={a[0]} min={-15} max={15} onChange={(x) => set(0, 0, x)} />
        <Stepper label="b" value={a[1]} min={-15} max={15} onChange={(x) => set(0, 1, x)} />
        <Stepper label="c" value={b[0]} min={-15} max={15} onChange={(x) => set(1, 0, x)} />
        <Stepper label="d" value={b[1]} min={-15} max={15} onChange={(x) => set(1, 1, x)} />
      </Controls>
      <p className="mono-line">
        α = a + bi = {i(a)}, β = c + di = {i(b)}
      </p>
      <svg viewBox="0 0 360 340" width={360} height={340} role="img" aria-label={`Multiples of ${i(b)} round ${i(a)}`}>
        {N > 0 &&
          Array.from({ length: 81 }, (_, k) => {
            const [m, n] = [(k % 9) - 4, Math.floor(k / 9) - 4];
            return (
              <g key={k}>
                {m < 4 && <line x1={X(corner(m, n))} y1={Y(corner(m, n))} x2={X(corner(m + 1, n))} y2={Y(corner(m + 1, n))} stroke="currentColor" strokeOpacity={0.3} />}
                {n < 4 && <line x1={X(corner(m, n))} y1={Y(corner(m, n))} x2={X(corner(m, n + 1))} y2={Y(corner(m, n + 1))} stroke="currentColor" strokeOpacity={0.3} />}
                <circle cx={X(corner(m, n))} cy={Y(corner(m, n))} r={3.5} fill="currentColor" />
              </g>
            );
          })}
        {N > 0 && <circle cx={180} cy={170} r={r1(s * Math.sqrt(N))} fill="var(--link)" fillOpacity={0.1} stroke="var(--link)" strokeDasharray="4 4" />}
        <line x1={180} y1={170} x2={X(a)} y2={Y(a)} stroke="var(--error)" strokeWidth={2.5} />
        <circle cx={180} cy={170} r={6} fill="var(--link)" />
        <circle cx={X(a)} cy={Y(a)} r={6} fill="var(--error)" />
      </svg>
      <Controls>
        <Act disabled={!N} onClick={() => {
          setLog((l) => [...l, `${i(a)} = (${i(q)})(${i(b)}) + (${i(r)})`]);
          setPair([b, r]);
        }}>
          Next Euclid step: divide β by the remainder
        </Act>
      </Controls>
      {log.length > 0 && (
        <p className="mono-line">
          {log.map((l, k) => (
            <span key={k}>
              {l}
              <br />
            </span>
          ))}
        </p>
      )}
      <Readout>
        {N === 0
          ? `The remainder is 0, so the gcd is the last divisor, ${i(a)}, up to a unit.`
          : `The corners are the multiples of β = ${i(b)}, a grid of tilted squares. α/β = ${signed(Math.round((u / N) * 100) / 100)} ${v < 0 ? "−" : "+"} ${Math.abs(Math.round((v / N) * 100) / 100)}i, so the nearest multiple uses q = ${i(q)}. The remainder r = ${i(r)} has N(r) = ${norm(r, -1)} < N(β) = ${N}: α is inside the dashed circle. No point of a square is further from a corner than half a diagonal, so N(r) ≤ N(β)/2 every time.`}
      </Readout>
    </Viz>
  );
}
