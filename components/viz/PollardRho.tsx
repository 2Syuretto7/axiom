"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Stepper, Viz, gcd } from "./parts";

function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}

/** Pollard's rho method with Floyd's cycle check: compare x_k with x_2k and take gcd(x_2k − x_k, n). */
export function PollardRho() {
  const [n0, setN] = useState(30623);
  const [x0, setX0] = useState(3);
  const [c, setC] = useState(-1);
  const n = Math.min(Math.max(n0, 4), 9999999);
  const f = (x: number) => {
    const v = (Number((BigInt(x) * BigInt(x)) % BigInt(n)) + c) % n;
    return (v + n) % n;
  };
  const seq: number[] = [((x0 % n) + n) % n];
  const rows: { k: number; xk: number; x2k: number; g: number }[] = [];
  let found = 0;
  for (let k = 1; k <= 60 && !found; k++) {
    while (seq.length <= 2 * k) seq.push(f(seq[seq.length - 1]));
    const g = gcd(Math.abs(seq[2 * k] - seq[k]), n);
    rows.push({ k, xk: seq[k], x2k: seq[2 * k], g });
    if (g > 1) found = g;
  }
  const proper = found > 1 && found < n;
  const tail = proper
    ? seq.slice(0, 2 * rows.length + 1).map((v) => v % found)
    : [];
  return (
    <Viz label="Pollard's rho method">
      <Controls>
        <NumberField
          label="n"
          value={n}
          min={4}
          max={9999999}
          onChange={setN}
        />
        <Stepper label="x₀" value={x0} min={0} max={20} onChange={setX0} />
        <Stepper label="c" value={c} min={-3} max={5} onChange={setC} />
      </Controls>
      <p className="mono-line">
        f(x) = x² {c < 0 ? "−" : "+"} {Math.abs(c)} (mod {n}); x ={" "}
        {seq.slice(0, 2 * rows.length + 1).join(", ")}
      </p>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>k</th>
            <th>x_k</th>
            <th>x_2k</th>
            <th>gcd(x_2k − x_k, n)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k} className={r.g > 1 ? "hot" : undefined}>
              <td>{r.k}</td>
              <td>{r.xk}</td>
              <td>{r.x2k}</td>
              <td>{r.g}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {proper && (
        <p className="mono-line">
          reduced mod {found}: {tail.join(", ")}
        </p>
      )}
      <Readout>
        {isPrime(n)
          ? `${n} is prime, so the gcd can only be 1 or ${n}: the method can never succeed, and the sequence simply cycles modulo ${n}.`
          : proper
            ? `Found ${n} = ${found} · ${n / found} after ${rows.length} steps. Modulo the hidden factor ${found} the sequence falls into a cycle (the tail and loop of the letter ρ), long before it does modulo ${n}, and the gcd catches the moment x_2k ≡ x_k (mod ${found}).`
            : found === n
              ? `The gcd jumped straight to ${n}: the sequence cycled modulo every factor at once. Try another x₀ or c.`
              : `No factor found in 60 steps${n % 2 === 0 ? "; n is even, so 2 divides it" : "; n may be prime"}.`}
      </Readout>
    </Viz>
  );
}
