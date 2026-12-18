"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "exp" | "airy" | "bessel" | "pole";

type Eq = {
  title: string;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  usesA: boolean;
  coeffs: (a0: number, a1: number, n: number) => number[];
  exact: (a0: number, a1: number) => (x: number) => number;
  note: string;
};

/** Solve y'' = x y from x = 0 with RK4, tabulated on both sides. */
function airyTable(a0: number, a1: number) {
  const h = 0.01;
  const L = 1200;
  const pos: number[] = [a0];
  const neg: number[] = [a0];
  for (const dir of [1, -1]) {
    let x = 0;
    let y = a0;
    let v = a1;
    const out = dir === 1 ? pos : neg;
    const s = dir * h;
    for (let i = 0; i < L; i++) {
      const f = (xx: number, yy: number) => xx * yy;
      const k1y = v;
      const k1v = f(x, y);
      const k2y = v + (s / 2) * k1v;
      const k2v = f(x + s / 2, y + (s / 2) * k1y);
      const k3y = v + (s / 2) * k2v;
      const k3v = f(x + s / 2, y + (s / 2) * k2y);
      const k4y = v + s * k3v;
      const k4v = f(x + s, y + s * k3y);
      y += (s / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
      v += (s / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      x += s;
      out.push(y);
    }
  }
  return (x: number) => {
    const t = Math.abs(x) / h;
    const i = Math.min(Math.floor(t), L - 1);
    const arr = x >= 0 ? pos : neg;
    return arr[i] + (t - i) * (arr[i + 1] - arr[i]);
  };
}

/** J₀(x) = (1/π) ∫₀^π cos(x sin θ) dθ by Simpson's rule. */
function besselJ0(x: number) {
  const n = 200;
  const h = Math.PI / n;
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
    s += w * Math.cos(x * Math.sin(i * h));
  }
  return (s * h) / 3 / Math.PI;
}

const EQS: Record<Key, Eq> = {
  exp: {
    title: "y″ − y = 0",
    xmin: -5,
    xmax: 5,
    ymin: -12,
    ymax: 12,
    usesA: true,
    coeffs: (a0, a1, n) => {
      const a = [a0, a1];
      for (let k = 2; k <= n; k++) a.push(a[k - 2] / (k * (k - 1)));
      return a;
    },
    exact: (a0, a1) => (x) => a0 * Math.cosh(x) + a1 * Math.sinh(x),
    note: "The recurrence aₙ = aₙ₋₂ / (n(n − 1)) shrinks the coefficients factorially, so the series converges for every x; more terms push the agreement further out.",
  },
  airy: {
    title: "y″ = xy (Airy)",
    xmin: -10,
    xmax: 3,
    ymin: -3,
    ymax: 6,
    usesA: true,
    coeffs: (a0, a1, n) => {
      const a = [a0, a1, 0];
      for (let k = 3; k <= n; k++) a.push(a[k - 3] / (k * (k - 1)));
      return a.slice(0, n + 1);
    },
    exact: (a0, a1) => airyTable(a0, a1),
    note: "The recurrence aₙ = aₙ₋₃ / (n(n − 1)) again converges everywhere. For x < 0 the solution oscillates faster and faster, and each extra term buys only a little more of it; for x > 0 it grows.",
  },
  bessel: {
    title: "x²y″ + xy′ + x²y = 0 (Bessel, order 0)",
    xmin: 0,
    xmax: 20,
    ymin: -1.2,
    ymax: 1.2,
    usesA: false,
    coeffs: (_a0, _a1, n) => {
      const a = [1, 0];
      for (let k = 2; k <= n; k++) a.push(-a[k - 2] / (k * k));
      return a.slice(0, n + 1);
    },
    exact: () => besselJ0,
    note: "Here a₀ = 1 and a₁ = 0 are forced; the solution is J₀(x). The terms alternate in sign and the coefficients shrink like 1/(4ᵏ(k!)²), so the series converges for every x, but you need many terms to follow the slowly decaying waves far out.",
  },
  pole: {
    title: "(x − 7)y′ + 2y = 0",
    xmin: -9,
    xmax: 12,
    ymin: -1,
    ymax: 10,
    usesA: false,
    coeffs: (_a0, _a1, n) => {
      const a = [1];
      for (let k = 1; k <= n; k++) a.push(((k + 1) / (7 * k)) * a[k - 1]);
      return a;
    },
    exact: () => (x) => 49 / ((7 - x) * (7 - x)),
    note: "Here y(0) = 1 and aₙ = (n + 1)/7ⁿ, so y = 49/(7 − x)². The equation's leading coefficient vanishes at x = 7, the solution blows up there, and the series converges only for |x| < 7. Adding terms helps inside that interval; outside it the partial sums run away, however many terms you take.",
  },
};

/** Partial sums of a power-series solution, against the true solution, as the number of terms grows. */
export function SeriesSolution() {
  const [key, setKey] = useState<Key>("exp");
  const [N, setN] = useState(6);
  const [a0, setA0] = useState(1);
  const [a1, setA1] = useState(0);
  const [x0, setX0] = useState(3);
  const E = EQS[key];
  const A = E.usesA ? a0 : 1;
  const B = E.usesA ? a1 : 0;
  const c = E.coeffs(A, B, N);
  const S = (x: number) => {
    let s = 0;
    for (let k = c.length - 1; k >= 0; k--) s = s * x + c[k];
    return s;
  };
  const Y = E.exact(A, B);
  const xp = Math.min(E.xmax, Math.max(E.xmin, x0));
  const sv = S(xp);
  const yv = Y(xp);
  const shown = c
    .map((v, k) => [v, k] as [number, number])
    .filter(([v]) => Math.abs(v) > 1e-15)
    .slice(0, 4)
    .map(([v, k]) => (k === 0 ? fmt(v, 4) : `${fmt(v, 4)}x${k === 1 ? "" : k <= 9 ? "²³⁴⁵⁶⁷⁸⁹"[k - 2] : `^${k}`}`))
    .join(" + ")
    .replace(/\+ -/g, "− ");
  return (
    <Viz label="Series solutions, term by term">
      <Controls>
        <Choice
          label="equation"
          value={key}
          onChange={(v) => setKey(v as Key)}
          options={[
            { value: "exp", label: "y″ − y = 0" },
            { value: "airy", label: "Airy" },
            { value: "bessel", label: "Bessel J₀" },
            { value: "pole", label: "(x − 7)y′ + 2y = 0" },
          ]}
        />
        <Stepper label="degree N" value={N} min={1} max={60} step={1} onChange={setN} format={(v) => fmt(v, 0)} />
        {E.usesA && <Stepper label="a₀ = y(0)" value={a0} min={-2} max={2} step={0.5} onChange={setA0} format={(v) => fmt(v, 1)} />}
        {E.usesA && <Stepper label="a₁ = y′(0)" value={a1} min={-2} max={2} step={0.5} onChange={setA1} format={(v) => fmt(v, 1)} />}
        <Stepper label="probe x" value={x0} min={E.xmin} max={E.xmax} step={0.5} onChange={setX0} format={(v) => fmt(v, 1)} />
      </Controls>
      <p className="mono-line">
        {E.title}; partial sum of degree {N}: y ≈ {shown || "0"}{c.filter((v) => Math.abs(v) > 1e-15).length > 4 ? " + …" : ""}
      </p>
      <Plot xmin={E.xmin} xmax={E.xmax} ymin={E.ymin} ymax={E.ymax} width={620} height={320} label={`The degree-${N} partial sum (dashed) against the true solution of ${E.title}.`}>
        {(s) => (
          <>
            {key === "pole" && (
              <>
                <rect x={s.x(-7)} y={s.y(E.ymax)} width={s.x(7) - s.x(-7)} height={s.y(E.ymin) - s.y(E.ymax)} fill="var(--success)" opacity={0.07} />
                <line x1={s.x(7)} y1={s.y(E.ymin)} x2={s.x(7)} y2={s.y(E.ymax)} stroke="var(--error)" strokeDasharray="3 4" strokeWidth={1.2} />
              </>
            )}
            <path d={curve(Y, E.xmin, key === "pole" ? 6.6 : E.xmax, s, 600, 40)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            {key === "pole" && <path d={curve(Y, 7.4, E.xmax, s, 300, 40)} fill="none" stroke="var(--link)" strokeWidth={2.4} />}
            <path d={curve(S, E.xmin, E.xmax, s, 800, 40)} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" />
            <line x1={s.x(xp)} y1={s.y(E.ymin)} x2={s.x(xp)} y2={s.y(E.ymax)} stroke="currentColor" opacity={0.25} />
            {Number.isFinite(yv) && Math.abs(yv) < 1e6 && <circle cx={s.x(xp)} cy={s.y(Math.max(E.ymin, Math.min(E.ymax, yv)))} r={4} fill="var(--link)" />}
            <circle cx={s.x(xp)} cy={s.y(Math.max(E.ymin, Math.min(E.ymax, sv)))} r={4} fill="var(--error)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        at x = {fmt(xp, 1)}: partial sum {fmt(sv, 4)}, true solution {Number.isFinite(yv) && Math.abs(yv) < 1e9 ? fmt(yv, 4) : "undefined"}, error {Number.isFinite(yv) && Math.abs(yv) < 1e9 ? fmt(Math.abs(sv - yv), 4) : "—"}
      </p>
      <Readout>{`The solid curve is the true solution; the dashed curve is the polynomial a₀ + a₁x + ⋯ + a_N x^N built from the recurrence. Near x = 0 they agree almost at once; raise the degree and watch the region of agreement spread. ${E.note}`}</Readout>
    </Viz>
  );
}
