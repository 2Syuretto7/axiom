"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { gcd } from "./parts";
import { fmt } from "./plot";

/** Spivak's function: 1/q at p/q in lowest terms, 0 at irrationals. Only finitely many points rise above ε. */
export function Thomae() {
  const [q, setQ] = useState(5); // ε = 1/q
  const [a10, setA] = useState(5); // a = a10/20
  const eps = 1 / q;
  const a = a10 / 20;
  const W = 460;
  const H = 240;
  const X = (x: number) => 20 + x * (W - 40);
  const Y = (y: number) => H - 20 - y * (H - 40) * 1.6;
  const dots: { x: number; y: number; big: boolean }[] = [];
  for (let d = 1; d <= 40; d++) for (let n = 0; n <= d; n++) if (gcd(n, d) === 1) dots.push({ x: n / d, y: 1 / d, big: 1 / d >= eps });
  const big = dots.filter((p) => p.big && Math.abs(p.x - a) > 1e-12);
  const delta = big.length ? Math.min(...big.map((p) => Math.abs(p.x - a))) : 1;
  return (
    <Viz label="a function with limit 0 everywhere">
      <Controls>
        <Stepper label="ε" value={q} min={2} max={12} onChange={setQ} format={(v) => `1/${v}`} />
        <Stepper label="a" value={a10} min={0} max={20} onChange={setA} format={(v) => fmt(v / 20, 3)} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Dots at p/q of height 1/q. ${big.length} of them, other than a = ${fmt(a)}, have height at least ε = 1/${q}; the nearest is ${fmt(delta, 4)} from a.`} style={{ width: "100%", maxWidth: W }}>
        <rect x={X(Math.max(0, a - delta))} y={0} width={X(Math.min(1, a + delta)) - X(Math.max(0, a - delta))} height={H - 20} fill="var(--link)" opacity={0.12} />
        <line x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity={0.5} />
        <line x1={X(0)} x2={X(1)} y1={Y(eps)} y2={Y(eps)} stroke="var(--success)" strokeDasharray="4 4" />
        {dots.map((p, i) => (
          <circle key={i} cx={X(p.x)} cy={Math.max(4, Y(p.y))} r={p.big ? 2.6 : 1.2} fill={p.big ? "var(--error)" : "currentColor"} opacity={p.big ? 1 : 0.6} />
        ))}
        <line x1={X(a)} x2={X(a)} y1={0} y2={H - 20} stroke="var(--link)" />
      </svg>
      <p className="mono-line">
        points with f ≥ 1/{q}: {big.length + (dots.some((p) => p.big && Math.abs(p.x - a) < 1e-12) ? 1 : 0)} · nearest one to a (other than a): {fmt(delta, 4)} away · δ = {fmt(delta, 4)}
      </p>
      <Readout>
        {`Only finitely many points (fractions with denominator at most ${q}) reach height ε = 1/${q}. Take δ to be the distance from a to the nearest of them other than a itself. Inside the shaded strip every value is less than ε, so |f(x) − 0| < ε for 0 < |x − a| < δ. This works for every ε and every a, so the limit is 0 everywhere, though f is positive at every rational.`}
      </Readout>
    </Viz>
  );
}
