"use client";

import { useState } from "react";
import { Act, r1 } from "./gparts";
import { isPrime, show } from "./gfp";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Dummit and Foote 9.5, Proposition 17: at most deg f roots over a field, and what goes wrong over ℤ/n. */
export function RootCounter() {
  const [n, setN] = useState(8);
  const [c, setC] = useState([7, 0, 1, 0]);
  const f = c.map((x) => x % n);
  while (f.length && !f[f.length - 1]) f.pop();
  const value = (x: number) => f.reduceRight((s, a) => (s * x + a) % n, 0);
  const roots = f.length ? Array.from({ length: n }, (_, x) => x).filter((x) => value(x) === 0) : [];
  const d = f.length - 1;
  const w = 380 / n;
  const over = f.length > 0 && roots.length > d;
  // Two roots a, b with (b − a)·g(b) = 0 but neither factor 0.
  const pair = over ? roots.slice(1).find((x) => { const y = x - roots[0]; return Array.from({ length: n }, (_, t) => t).some((t) => t && (t * y) % n === 0); }) : undefined;
  const set = (k: number[], m: number) => {
    setC(k);
    setN(m);
  };
  return (
    <Viz label="counting roots modulo n">
      <div className="gp-chips">
        <Act onClick={() => set([7, 0, 1, 0], 8)}>x² − 1 mod 8</Act>
        <Act onClick={() => set([6, 0, 1, 0], 7)}>x² − 1 mod 7</Act>
        <Act onClick={() => set([0, 11, 0, 1], 12)}>x³ − x mod 12</Act>
        <Act onClick={() => set([0, 2, 3, 1], 6)}>x³ + 3x² + 2x mod 6</Act>
      </div>
      <Controls>
        <Stepper label="n" value={n} min={2} max={16} onChange={setN} />
        {[3, 2, 1, 0].map((i) => (
          <Stepper key={i} label={["1", "x", "x²", "x³"][i]} value={c[i] % n} min={0} max={n - 1} onChange={(v) => setC(c.map((x, j) => (j === i ? v : x)))} />
        ))}
      </Controls>
      <svg viewBox="0 0 400 220" width={400} height={220} role="img" aria-label={`The values of ${show(f)} modulo ${n}`}>
        <rect x={10} y={r1(190 - 170 / n)} width={380} height={r1(170 / n)} fill="var(--link)" fillOpacity={0.14} />
        {Array.from({ length: n }, (_, x) => (
          <g key={x}>
            <line x1={r1(10 + (x + 0.5) * w)} x2={r1(10 + (x + 0.5) * w)} y1={20} y2={190} stroke="currentColor" strokeOpacity={0.12} />
            <circle cx={r1(10 + (x + 0.5) * w)} cy={r1(190 - ((value(x) + 0.5) * 170) / n)} r={value(x) ? 4 : 7} fill={value(x) ? "currentColor" : "var(--link)"} />
            <text x={r1(10 + (x + 0.5) * w)} y={209} textAnchor="middle" fontSize={12} fill="currentColor">
              {x}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        {f.length === 0 ? "This is the zero polynomial, which the theorem leaves out." : `f = ${show(f)} has degree ${d} and ${roots.length} ${roots.length === 1 ? "root" : "roots"} modulo ${n}${roots.length ? `: ${roots.join(", ")}` : ""}.`} {over ? `That is more than the degree. ${pair !== undefined ? `The proof breaks at (b − a)g(b) = 0: for the roots ${roots[0]} and ${pair}, b − a = ${pair - roots[0]} is a zero divisor modulo ${n}, so g(b) need not be 0.` : ""}` : isPrime(n) ? `${n} is prime, so ℤ/${n} is a field and there are never more than ${d < 0 ? "deg f" : d}. Can you find a counterexample?` : "Not too many here, but n is not prime. Look for a polynomial with more roots than its degree."}
      </Readout>
    </Viz>
  );
}
