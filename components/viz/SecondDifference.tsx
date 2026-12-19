"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { num } from "./linalg";

const LOADS = {
  one: { f: () => 1, u: (x: number) => (x * (1 - x)) / 2, label: "f = 1", top: 0.14 },
  sine: { f: (x: number) => Math.PI * Math.PI * Math.sin(Math.PI * x), u: (x: number) => Math.sin(Math.PI * x), label: "f = π² sin πx", top: 1.1 },
  ramp: { f: (x: number) => 6 * x, u: (x: number) => x - x * x * x, label: "f = 6x", top: 0.42 },
} as const;
type Key = keyof typeof LOADS;

/** Solve the −1, 2, −1 system by elimination, returning the solution and the pivots. */
function solve(n: number, rhs: number[]) {
  const piv: number[] = [];
  const c: number[] = [];
  for (let j = 0; j < n; j++) {
    // Subtracting ℓ = −1/piv[j − 1] times row j − 1 leaves 2 − 1/piv[j − 1] on the diagonal.
    piv.push(j === 0 ? 2 : 2 - 1 / piv[j - 1]);
    c.push(j === 0 ? rhs[0] : rhs[j] + c[j - 1] / piv[j - 1]);
  }
  const u = new Array<number>(n).fill(0);
  for (let j = n - 1; j >= 0; j--) u[j] = (c[j] + (j < n - 1 ? u[j + 1] : 0)) / piv[j];
  return { u, piv };
}

/** Strang 1.7: −u″ = f on [0, 1] with u(0) = u(1) = 0 becomes a tridiagonal system Au = h²f. */
export function SecondDifference() {
  const [key, setKey] = useState<Key>("one");
  const [n, setN] = useState(5);
  const L = LOADS[key];
  const h = 1 / (n + 1);
  const xs = Array.from({ length: n }, (_, j) => (j + 1) * h);
  const { u, piv } = solve(n, xs.map((x) => h * h * L.f(x)));
  const err = Math.max(...xs.map((x, j) => Math.abs(u[j] - L.u(x))));
  const W = 480;
  const H = 280;
  const pad = 30;
  const X = (x: number) => pad + x * (W - 2 * pad);
  const Y = (y: number) => H - pad - (y / L.top) * (H - 2 * pad);
  const exact = Array.from({ length: 121 }, (_, i) => i / 120)
    .map((x) => `${X(x)},${Y(L.u(x))}`)
    .join(" ");
  const pts = [0, ...xs, 1].map((x, i) => [x, i === 0 || i === n + 1 ? 0 : u[i - 1]]);
  return (
    <Viz label="−u″ = f as a tridiagonal system">
      <Controls>
        <Choice label="load" value={key} onChange={(v: Key) => setKey(v)} options={(Object.keys(LOADS) as Key[]).map((v) => ({ value: v, label: LOADS[v].label }))} />
      </Controls>
      <Controls>
        <Stepper label="unknowns n" value={n} min={1} max={30} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="The exact solution u(x) and the values u₁ to uₙ from the matrix equation" style={{ width: "100%", maxWidth: W }}>
        <line x1={X(0)} x2={X(1)} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity={0.55} />
        <text x={X(0)} y={Y(0) + 16} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
          0
        </text>
        <text x={X(1)} y={Y(0) + 16} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.6}>
          1
        </text>
        <polyline points={exact} fill="none" stroke="var(--link)" strokeWidth={2} />
        <polyline points={pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="none" stroke="var(--error)" strokeOpacity={0.5} />
        {pts.slice(1, -1).map(([x, y], i) => (
          <circle key={i} cx={X(x)} cy={Y(y)} r={n > 15 ? 3 : 4.5} fill="var(--error)" />
        ))}
      </svg>
      <p className="mono-line">
        h = 1/{n + 1} · pivots {piv.slice(0, 5).map((p) => num(p, 3)).join(", ")}
        {n > 5 ? ", …" : ""} · largest error {err < 1e-12 ? "0" : err.toExponential(1)}
      </p>
      <Readout>
        {key === "one"
          ? `The dots (from Au = h²f) lie exactly on the curve u = x(1 − x)/2 for every n: the second difference of a quadratic is exactly its second derivative. The pivots are 2/1, 3/2, 4/3, …, (n + 1)/n, all positive.`
          : `The dots come from ${n} equations −uⱼ₋₁ + 2uⱼ − uⱼ₊₁ = h²f(jh). Doubling n roughly quarters the largest error, because the second difference is accurate to order h². Elimination on this tridiagonal matrix costs only about 2n operations.`}
      </Readout>
    </Viz>
  );
}
