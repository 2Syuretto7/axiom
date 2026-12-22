"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt } from "./plot";
import { primesTo } from "./special";

/** The staircases π, ψ and the area under ψ, with their smooth approximations. */
export function PrimeStaircase() {
  const [k, setK] = useState<"pi" | "psi" | "area">("pi");
  const [e, setE] = useState(2);
  const X = [20, 50, 100, 200, 500, 1000][e];
  const P = primesTo(X);
  const lam = Array.from({ length: X + 1 }, () => 0);
  for (const p of P) for (let q = p; q <= X; q *= p) lam[q] = Math.log(p);
  const psi: number[] = [];
  const area: number[] = [];
  const count: number[] = [];
  let a = 0;
  let b = 0;
  let n = 0;
  for (let m = 0; m <= X; m++) {
    area.push(b);
    a += lam[m];
    if (P[n] === m) n++;
    psi.push(a);
    count.push(n);
    b += a;
  }
  const li = (x: number) => { let s = 0; const N = 200; for (let j = 0; j < N; j++) s += (x - 2) / N / Math.log(2 + ((j + 0.5) * (x - 2)) / N); return s; };
  const step = (v: number[]) => (x: number) => v[Math.floor(x)];
  const T = {
    pi: { f: step(count), g: [{ h: (x: number) => (x > 2 ? x / Math.log(x) : NaN), n: "x/log x" }, { h: (x: number) => (x > 2 ? li(x) : NaN), n: "Li(x)" }] },
    psi: { f: step(psi), g: [{ h: (x: number) => x, n: "x" }] },
    area: { f: (x: number) => area[Math.floor(x)] + (x - Math.floor(x)) * psi[Math.floor(x)], g: [{ h: (x: number) => (x * x) / 2, n: "x²/2" }] },
  }[k];
  const end = T.f(X);
  const top = Math.max(end, ...T.g.map((q) => q.h(X))) * 1.05;
  const W = 560;
  const H = 340;
  const x = (v: number) => 30 + (v / X) * (W - 50);
  const y = (v: number) => H - 26 - (v / top) * (H - 46);
  const path = (f: (v: number) => number, m = 800) => curve(f, 0, X - 0.001, { x, y }, m);
  return (
    <Viz label="the staircase of the primes">
      <Controls>
        <Choice label="count" options={[{ value: "pi", label: "π(x)" }, { value: "psi", label: "ψ(x)" }, { value: "area", label: "ψ₁(x), the area under ψ" }]} value={k} onChange={setK} />
        <Stepper label="up to x" value={e} min={0} max={5} onChange={setE} format={(j) => String([20, 50, 100, 200, 500, 1000][j])} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Staircase of primes with its approximation" style={{ width: "100%", maxWidth: W }}>
        <line x1={x(0)} x2={x(X)} y1={y(0)} y2={y(0)} stroke="currentColor" opacity={0.5} />
        <line x1={x(0)} x2={x(0)} y1={y(0)} y2={y(top)} stroke="currentColor" opacity={0.5} />
        {[0.25, 0.5, 0.75, 1].map((q) => <text key={q} x={x(X * q)} y={H - 8} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.65}>{X * q}</text>)}
        {T.g.map((q, j) => <path key={q.n} d={path(q.h, 200)} fill="none" stroke={j ? "var(--success)" : "var(--error)"} strokeWidth={2} strokeDasharray="6 4" />)}
        <path d={path(T.f, 2000)} fill="none" stroke="var(--link)" strokeWidth={2} />
      </svg>
      <Readout>
        At x = {X} the count is {fmt(end, 1)}. {T.g.map((q) => `${q.n} = ${fmt(q.h(X), 1)}, quotient ${fmt(end / q.h(X), 3)}`).join("; ")}. {k === "pi" ? "Red: x/log x, green: Li(x)." : k === "psi" ? "With the weights log p the comparison is just the line y = x." : "The area has no steps any more, and its quotient settles faster."}
      </Readout>
    </Viz>
  );
}
