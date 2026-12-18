"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

function isPrime(n: number) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

function phiOf(n: number) {
  let c = 0;
  for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
  return c;
}

/** For a prime p, sort 1, …, p − 1 by their order: for each d | p − 1 exactly φ(d) of them have order d. */
export function OrderCount() {
  const [i, setI] = useState(5);
  const primes = Array.from({ length: 200 }, (_, k) => k).filter(isPrime);
  const p = primes[Math.min(i, primes.length - 1)];
  const byOrder = new Map<number, number[]>();
  for (let a = 1; a < p; a++) {
    let x = a % p;
    let k = 1;
    while (x !== 1) {
      x = (x * a) % p;
      k++;
    }
    const list = byOrder.get(k) ?? [];
    list.push(a);
    byOrder.set(k, list);
  }
  const divs = Array.from({ length: p - 1 }, (_, k) => k + 1).filter((d) => (p - 1) % d === 0);
  const W = 520;
  const barH = 18;
  const H = divs.length * (barH + 6) + 10;
  const scale = (W - 140) / (p - 1);
  return (
    <Viz label="how many residues have each order">
      <Controls>
        <Stepper label="p" value={i} min={0} max={primes.length - 1} onChange={setI} format={(v) => String(primes[v])} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Residues modulo ${p} grouped by order`} style={{ width: "100%", maxWidth: W }}>
        {divs.map((d, j) => {
          const y = 6 + j * (barH + 6);
          const count = byOrder.get(d)?.length ?? 0;
          return (
            <g key={d}>
              <text x={60} y={y + barH - 5} fontSize={12} textAnchor="end" fill="currentColor">
                order {d}
              </text>
              <rect x={70} y={y} width={Math.max(count * scale, 1)} height={barH} fill="var(--link)" opacity={0.8} />
              <text x={76 + count * scale} y={y + barH - 5} fontSize={12} fill="currentColor">
                {count} = φ({d})
              </text>
            </g>
          );
        })}
      </svg>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <tbody>
            {divs.map((d) => (
              <tr key={d}>
                <th>{d}</th>
                <td style={{ textAlign: "left" }}>{(byOrder.get(d) ?? []).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`The divisors of p − 1 = ${p - 1} are ${divs.join(", ")}. For each divisor d exactly φ(d) residues have order d, and these counts add up to ${p - 1} by Gauss's identity. In particular ${p} has φ(${p - 1}) = ${phiOf(p - 1)} primitive roots: ${(byOrder.get(p - 1) ?? []).join(", ")}.`}
      </Readout>
    </Viz>
  );
}
