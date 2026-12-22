"use client";

import { useState } from "react";
import { isPrime } from "./gfp";
import { type Z2, factorisations, norm, show } from "./quadratic";
import { r1 } from "./gparts";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const kind = ([a, b]: Z2): "ramified" | "split" | "inert" | null => {
  const N = a * a + b * b;
  if (N === 2) return "ramified";
  if (isPrime(N)) return "split";
  const m = a === 0 ? Math.abs(b) : b === 0 ? Math.abs(a) : 0;
  return m % 4 === 3 && isPrime(m) ? "inert" : null;
};
const TONE = { ramified: "var(--success)", split: "var(--link)", inert: "var(--error)" };

/** Dummit and Foote 8.3, Corollary 19: the irreducibles of ℤ[i] in the plane. */
export function GaussianPrimes() {
  const [size, setSize] = useState("12");
  const [a, setA] = useState(5);
  const [b, setB] = useState(0);
  const M = Number(size);
  const s = 176 / (M + 0.5);
  const X = (x: number) => r1(180 + s * x);
  const Y = (y: number) => r1(180 - s * y);
  const z: Z2 = [a, b];
  const N = norm(z, -1);
  const k = kind(z);
  const f = N > 1 && !k ? factorisations(z, -1)[0] : [];
  const cells = Array.from({ length: (2 * M + 1) ** 2 }, (_, i): Z2 => [(i % (2 * M + 1)) - M, Math.floor(i / (2 * M + 1)) - M]);
  return (
    <Viz label="the Gaussian primes">
      <Controls>
        <Choice label="Out to" value={size} onChange={setSize} options={["8", "12", "20", "30"].map((value) => ({ value, label: value }))} />
        <Stepper label="a" value={a} min={-12} max={12} onChange={setA} />
        <Stepper label="b" value={b} min={-12} max={12} onChange={setB} />
      </Controls>
      <svg viewBox="0 0 360 360" width={360} height={360} role="img" aria-label="The Gaussian primes as coloured squares">
        {cells.map((c, i) => {
          const t = kind(c);
          return t && <rect key={i} x={r1(X(c[0]) - s * 0.45)} y={r1(Y(c[1]) - s * 0.45)} width={r1(s * 0.9)} height={r1(s * 0.9)} fill={TONE[t]} />;
        })}
        <circle cx={180} cy={180} r={2.5} fill="currentColor" />
        {Math.abs(a) <= M && Math.abs(b) <= M && <circle cx={X(a)} cy={Y(b)} r={r1(Math.max(s * 0.8, 7))} fill="none" stroke="currentColor" strokeWidth={2.5} />}
      </svg>
      <Readout>
        {show(z, "i")} has norm {N}. {N === 0 ? "It is zero." : N === 1 ? "It is a unit." : k === "ramified" ? "It is prime, of norm 2: this is 1 + i up to a unit, and 2 = −i(1 + i)²." : k === "split" ? `It is prime, because its norm is a prime number. So ${N} = ${Math.abs(a)}² + ${Math.abs(b)}² splits into two factors, ${show([Math.abs(a), Math.abs(b)], "i")} and ${show([Math.abs(a), -Math.abs(b)], "i")}.` : k === "inert" ? "It is prime: an ordinary prime that is 3 mod 4, times a unit. It is not a sum of two squares, so it does not split." : `It is not prime: up to a unit it is ${f.map((y) => `(${show(y, "i")})`).join("")}.`} The eight-fold symmetry comes from the four units and from conjugation. The red squares lie only on the axes.
      </Readout>
    </Viz>
  );
}
