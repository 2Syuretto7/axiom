"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

function smallestFactor(n: number) {
  if (n % 2 === 0) return 2;
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return d;
  return n;
}

const sup = (k: number) => String(k).split("").map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("");

/** Factoring by splitting off the smallest prime factor each time; the canonical form collects the primes. */
export function SmallestPrimeTree() {
  const [n, setN] = useState(17460);
  const steps: { m: number; p: number }[] = [];
  let m = n;
  while (m > 1) {
    const p = smallestFactor(m);
    steps.push({ m, p });
    m = m / p;
  }
  const counts = new Map<number, number>();
  for (const s of steps) counts.set(s.p, (counts.get(s.p) ?? 0) + 1);
  const canon = [...counts.entries()].map(([p, k]) => (k === 1 ? `${p}` : `${p}${sup(k)}`)).join(" · ");
  const rowH = 30;
  const W = 360;
  const H = Math.max(steps.length, 1) * rowH + 20;
  return (
    <Viz label="splitting off the smallest prime">
      <Controls>
        <NumberField label="n" value={n} min={2} max={9999999} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Factor tree of ${n}: ${canon}.`} style={{ width: "100%", maxWidth: 380 }}>
        {steps.map((s, i) => {
          const y = 18 + i * rowH;
          const x = 60 + i * 14;
          const last = s.p === s.m;
          return (
            <g key={i}>
              <text x={x} y={y} fontSize={13} fill="currentColor" textAnchor="end">
                {s.m}
              </text>
              {!last && (
                <>
                  <line x1={x + 4} y1={y - 4} x2={x + 40} y2={y - 4} stroke="currentColor" opacity={0.3} />
                  <text x={x + 46} y={y} fontSize={13} fill="var(--link)">
                    {s.p}
                  </text>
                  <line x1={x - 8} y1={y + 4} x2={x + 6} y2={y + rowH - 14} stroke="currentColor" opacity={0.3} />
                </>
              )}
              {last && (
                <text x={x + 10} y={y} fontSize={12} fill="var(--link)">
                  prime
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mono-line">
        {n} = <span className="hot">{canon}</span>
      </p>
      <Readout>
        {steps.length === 1
          ? `${n} has no divisor between 1 and itself: it is prime. Trial division only had to go up to √${n} ≈ ${Math.floor(Math.sqrt(n))} to know.`
          : `Each step divides off the smallest prime factor of what is left, found by trying divisors up to its square root. The theorem says any other order of splitting, say ${n} = ${steps[0].p * (steps[1]?.p ?? 1)} · ${n / (steps[0].p * (steps[1]?.p ?? 1))} first, ends with exactly the same primes.`}
      </Readout>
    </Viz>
  );
}
