"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { sym3eig } from "./PdTests";

type M3 = number[][];

const MATS: Record<string, { name: string; A: M3 }> = {
  strang: {
    name: "[3 3 0; 3 10 7; 0 7 8]",
    A: [
      [3, 3, 0],
      [3, 10, 7],
      [0, 7, 8],
    ],
  },
  tri: {
    name: "[2 −1 0; −1 2 −1; 0 −1 2]",
    A: [
      [2, -1, 0],
      [-1, 2, -1],
      [0, -1, 2],
    ],
  },
  mixed: {
    name: "[1 2 0; 2 −2 3; 0 3 1]",
    A: [
      [1, 2, 0],
      [2, -2, 3],
      [0, 3, 1],
    ],
  },
};

/** Pivots of A − σI by elimination without exchanges; null marks a zero pivot that stops elimination. */
function pivots(A: M3, sigma: number): (number | null)[] {
  const a = A.map((r, i) => r.map((v, j) => v - (i === j ? sigma : 0)));
  const out: (number | null)[] = [];
  for (let k = 0; k < 3; k++) {
    const p = a[k][k];
    if (Math.abs(p) < 1e-12) {
      out.push(0);
      while (out.length < 3) out.push(null);
      return out;
    }
    out.push(p);
    for (let i = k + 1; i < 3; i++) {
      const m = a[i][k] / p;
      for (let j = k; j < 3; j++) a[i][j] -= m * a[k][j];
    }
  }
  return out;
}

const negCount = (A: M3, s: number) => {
  // A zero pivot stops elimination; a tiny shift past it gives the same count for every σ just above.
  const p = pivots(A, s).some((v) => v === null)
    ? pivots(A, s + 1e-7)
    : pivots(A, s);
  return p.filter((v) => v !== null && v < 0).length;
};

/** Strang 6.2 (6G: signs of pivots agree with signs of eigenvalues; locating eigenvalues by bisection): the number of negative pivots of A − σI is the number of eigenvalues below σ. */
export function PivotBisection() {
  const [key, setKey] = useState("strang");
  const [sigma, setSigma] = useState(2);
  const A = MATS[key].A;
  const p = pivots(A, sigma);
  const lam = sym3eig(A);
  const neg = negCount(A, sigma);
  const lo0 = -6;
  const hi0 = 18;
  const steps: [number, number][] = [];
  let lo = lo0;
  let hi = hi0;
  for (let i = 0; i < 7; i++) {
    steps.push([lo, hi]);
    const mid = (lo + hi) / 2;
    if (negCount(A, mid) >= 1) hi = mid;
    else lo = mid;
  }
  const W = 480;
  const X = (v: number) => 20 + ((v - lo0) / (hi0 - lo0)) * (W - 40);

  return (
    <Viz label="Pivots count the eigenvalues below a shift">
      <Controls>
        <Choice
          label="matrix A"
          options={Object.entries(MATS).map(([v, m]) => ({
            value: v,
            label: m.name,
          }))}
          value={key}
          onChange={setKey}
        />
        <Stepper
          label="shift σ"
          value={sigma}
          min={-6}
          max={18}
          step={0.25}
          onChange={setSigma}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        pivots of A − σI:{" "}
        {p.map((v, i) => (
          <span
            key={i}
            style={{
              color:
                v === null
                  ? "currentColor"
                  : v < 0
                    ? "var(--error)"
                    : v > 0
                      ? "var(--success)"
                      : "currentColor",
            }}
          >
            {v === null ? "stopped" : fmt(v)}
            {i < 2 ? ",  " : ""}
          </span>
        ))}
      </p>
      <svg
        viewBox={`0 0 ${W} 90`}
        role="img"
        aria-label="number line with the eigenvalues of A and the shift σ"
        style={{ width: "100%", maxWidth: W }}
      >
        <line
          x1={X(lo0)}
          x2={X(hi0)}
          y1={45}
          y2={45}
          stroke="currentColor"
          opacity={0.5}
        />
        {[-5, 0, 5, 10, 15].map((v) => (
          <g key={v}>
            <line
              x1={X(v)}
              x2={X(v)}
              y1={41}
              y2={49}
              stroke="currentColor"
              opacity={0.5}
            />
            <text
              x={X(v)}
              y={66}
              fontSize={11}
              textAnchor="middle"
              fill="currentColor"
              opacity={0.6}
            >
              {v}
            </text>
          </g>
        ))}
        {lam.map((l, i) => (
          <circle
            key={i}
            cx={X(l)}
            cy={45}
            r={5}
            fill={l < sigma ? "var(--error)" : "var(--link)"}
          />
        ))}
        <line
          x1={X(sigma)}
          x2={X(sigma)}
          y1={18}
          y2={72}
          stroke="var(--error)"
          strokeWidth={2}
        />
        <text
          x={X(sigma)}
          y={13}
          fontSize={11}
          textAnchor="middle"
          fill="currentColor"
        >
          σ
        </text>
      </svg>
      <Readout>
        {p.some((v) => v === null)
          ? "A zero pivot stops elimination, so σ is itself an eigenvalue of one of the upper left corners. Just above σ there are "
          : ""}
        {neg} negative {neg === 1 ? "pivot" : "pivots"}, so {neg}{" "}
        {neg === 1 ? "eigenvalue lies" : "eigenvalues lie"} below σ ={" "}
        {fmt(sigma)} (the dots on the line, red when below σ). Bisection for the
        smallest eigenvalue, testing only the signs of pivots at each midpoint:{" "}
        {steps.map(([a, b]) => `[${fmt(a)}, ${fmt(b)}]`).join(" → ")}. The
        smallest eigenvalue is {fmt(lam[0])}.
      </Readout>
    </Viz>
  );
}
