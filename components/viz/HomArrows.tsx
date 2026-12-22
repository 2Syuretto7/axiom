"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";
import { tint } from "./gparts";

const W = 340;

/** Dummit and Foote 1.6: send 1 to a. The map ℤ/m → ℤ/n is a homomorphism only when ma ≡ 0. */
export function HomArrows() {
  const [m, setM] = useState(6);
  const [n, setN] = useState(4);
  const [a, setA] = useState(2);
  const b = Math.min(a, n - 1);
  const good = (m * b) % n === 0;
  const f = (x: number) => (x * b) % n;
  const H = 34 * Math.max(m, n) + 24;
  const y = (i: number, k: number) => 24 + ((i + 0.5) * (H - 24)) / k;
  const kernel = Array.from({ length: m }, (_, x) => x).filter((x) => f(x) === 0);
  const image = [...new Set(Array.from({ length: m }, (_, x) => f(x)))].sort((x, z) => x - z);
  const allowed = Array.from({ length: n }, (_, x) => x).filter((x) => (m * x) % n === 0);
  const slot = (v: number) => image.indexOf(v);
  return (
    <Viz label="where can 1 go?">
      <Controls>
        <Stepper label="m" value={m} min={2} max={12} onChange={setM} />
        <Stepper label="n" value={n} min={2} max={12} onChange={(x) => {
          setN(x);
          setA(Math.min(a, x - 1));
        }} />
        <Stepper label="image of 1" value={b} min={0} max={n - 1} onChange={setA} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Arrows from Z mod ${m} to Z mod ${n}, sending x to ${b}x`}>
        <text x={60} y={14} textAnchor="middle" fontSize={13} fill="currentColor">
          ℤ/{m}
        </text>
        <text x={W - 60} y={14} textAnchor="middle" fontSize={13} fill="currentColor">
          ℤ/{n}
        </text>
        {Array.from({ length: m }, (_, x) => (
          <line key={x} x1={76} y1={y(x, m)} x2={W - 76} y2={y(f(x), n)} stroke={f(x) === 0 ? "var(--link)" : "currentColor"} strokeOpacity={f(x) === 0 ? 1 : 0.45} strokeWidth={f(x) === 0 ? 2.2 : 1.2} />
        ))}
        {!good && <line x1={76} y1={y(0, m)} x2={W - 76} y2={y((m * b) % n, n)} stroke="var(--error)" strokeWidth={2.4} strokeDasharray="6 4" />}
        {Array.from({ length: m }, (_, x) => (
          <g key={x}>
            <circle cx={60} cy={y(x, m)} r={14} fill={good ? tint(slot(f(x)), image.length) : "var(--canvas)"} stroke="currentColor" strokeOpacity={0.5} />
            <text x={60} y={y(x, m) + 5} textAnchor="middle" fontSize={13} fill="currentColor">
              {x}
            </text>
          </g>
        ))}
        {Array.from({ length: n }, (_, x) => (
          <g key={x} opacity={image.includes(x) ? 1 : 0.4}>
            <circle cx={W - 60} cy={y(x, n)} r={14} fill={good && image.includes(x) ? tint(slot(x), image.length) : "var(--canvas)"} stroke="currentColor" strokeOpacity={0.5} />
            <text x={W - 60} y={y(x, n) + 5} textAnchor="middle" fontSize={13} fill="currentColor">
              {x}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {good
          ? `x ↦ ${b}x is a homomorphism. Its kernel (highlighted arrows) is {${kernel.join(", ")}} and its image is {${image.join(", ")}}: ${kernel.length} · ${image.length} = ${m}. Each element of the image is hit by exactly ${kernel.length}. It is ${kernel.length === 1 ? "injective" : "not injective"}${image.length === n ? " and surjective" : ""}${kernel.length === 1 && image.length === n ? ": an isomorphism" : ""}.`
          : `Not a homomorphism, or even a function on ℤ/${m}. There ${m} = 0, but ${m} · ${b} = ${(m * b) % n} ≠ 0 modulo ${n}, so 0 would need two images (red).`}{" "}
        The images of 1 that work are {allowed.join(", ")}: gcd({m}, {n}) = {gcd(m, n)} of them.
      </Readout>
    </Viz>
  );
}
