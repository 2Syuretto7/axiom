"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

type Step = { k: number; v: number[]; how: string };

/** Euler's descent: from x² + y² + 1 = kp down to a sum of four squares equal to p. */
function descend(p: number): Step[] {
  if (p === 2) return [{ k: 1, v: [1, 1, 0, 0], how: "2 = 1² + 1²" }];
  const h = (p - 1) / 2;
  const first = new Map<number, number>();
  for (let x = 0; x <= h; x++) if (!first.has((x * x + 1) % p)) first.set((x * x + 1) % p, x);
  let x0 = 0;
  let y0 = 0;
  for (let y = 0; y <= h; y++) {
    const r = (p - ((y * y) % p)) % p;
    if (first.has(r)) {
      x0 = first.get(r)!;
      y0 = y;
      break;
    }
  }
  let v = [x0, y0, 1, 0];
  let k = (x0 * x0 + y0 * y0 + 1) / p;
  const steps: Step[] = [{ k, v: [...v], how: `pigeonhole: 1 + ${x0}² ≡ −${y0}² (mod ${p})` }];
  let guard = 0;
  while (k > 1 && guard++ < 60) {
    if (k % 2 === 0) {
      const sorted = [...v].sort((a, b) => Math.abs(a % 2) - Math.abs(b % 2));
      const [a, b, c, d] = sorted;
      v = [(a - b) / 2, (a + b) / 2, (c - d) / 2, (c + d) / 2];
      k /= 2;
      steps.push({ k, v: [...v], how: "k even: pair terms of equal parity and halve" });
    } else {
      const half = Math.floor(k / 2);
      const m = v.map((t) => ((((t + half) % k) + k) % k) - half);
      const n = m.reduce((s, t) => s + t * t, 0) / k;
      const [x, y, z, w] = v;
      const [a, b, c, d] = m;
      const r = x * a + y * b + z * c + w * d;
      const s = x * b - y * a + z * d - w * c;
      const t = x * c - y * d - z * a + w * b;
      const u = x * d + y * c - z * b - w * a;
      v = [r / k, s / k, t / k, u / k];
      steps.push({ k: n, v: [...v], how: `k odd: reduce mod ${k} to (${m.join(", ")}), sum ${n}·${k}; Euler's identity, divide by ${k}` });
      k = n;
    }
  }
  return steps;
}

const sq = (v: number[]) => v.map((t) => (t < 0 ? `(${t})²` : `${t}²`)).join(" + ");

/** Lagrange's four-square theorem for a prime, by Euler's descent on the multiplier k. */
export function FourSquaresDescent() {
  const [p0, setP] = useState(23);
  const p = Math.min(Math.max(p0, 2), 20000);
  const prime = isPrime(p);
  const steps = prime ? descend(p) : [];
  const last = steps[steps.length - 1];
  return (
    <Viz label="four squares by descent">
      <Controls>
        <NumberField label="p" value={p} min={2} max={20000} onChange={setP} />
      </Controls>
      {prime ? (
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>k</th>
              <th>kp as four squares</th>
              <th>step</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((st, i) => (
              <tr key={i} className={i === steps.length - 1 ? "hot" : undefined}>
                <td>{st.k}</td>
                <td className="mono-line">
                  {st.k * p} = {sq(st.v)}
                </td>
                <td>{st.how}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="mono-line">{p} is not prime: choose a prime p.</p>
      )}
      <Readout>
        {prime
          ? steps.length === 1
            ? `The pigeonhole step already lands on k = 1: ${p} = ${sq(last.v)}.`
            : `Starting from the multiple ${steps[0].k}·${p} of p, each step strictly lowers the multiplier k, so the descent reaches k = 1 after ${steps.length - 1} step${steps.length === 2 ? "" : "s"}: ${p} = ${sq(last.v)}.`
          : "The descent works prime by prime; Euler's identity then handles products."}
      </Readout>
    </Viz>
  );
}
