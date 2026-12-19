"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type M3 = number[][];

/** Eigenvalues of a real symmetric 3 × 3 matrix, in increasing order (trigonometric closed form). */
export function sym3eig(A: M3): number[] {
  const p1 = A[0][1] ** 2 + A[0][2] ** 2 + A[1][2] ** 2;
  const q = (A[0][0] + A[1][1] + A[2][2]) / 3;
  if (p1 < 1e-14) return [A[0][0], A[1][1], A[2][2]].sort((u, v) => u - v);
  const p2 =
    (A[0][0] - q) ** 2 + (A[1][1] - q) ** 2 + (A[2][2] - q) ** 2 + 2 * p1;
  const p = Math.sqrt(p2 / 6);
  const B = A.map((row, i) => row.map((v, j) => (v - (i === j ? q : 0)) / p));
  const detB =
    B[0][0] * (B[1][1] * B[2][2] - B[1][2] * B[2][1]) -
    B[0][1] * (B[1][0] * B[2][2] - B[1][2] * B[2][0]) +
    B[0][2] * (B[1][0] * B[2][1] - B[1][1] * B[2][0]);
  const r = Math.max(-1, Math.min(1, detB / 2));
  const phi = Math.acos(r) / 3;
  const l3 = q + 2 * p * Math.cos(phi);
  const l1 = q + 2 * p * Math.cos(phi + (2 * Math.PI) / 3);
  return [l1, 3 * q - l1 - l3, l3];
}

const PRESETS: Record<string, { name: string; B: M3 }> = {
  tri: {
    name: "−1, 2, −1 at s = 2",
    B: [
      [0, -1, 0],
      [-1, 0, -1],
      [0, -1, 0],
    ],
  },
  ring: {
    name: "all −1 off the diagonal",
    B: [
      [0, -1, -1],
      [-1, 0, -1],
      [-1, -1, 0],
    ],
  },
  mixed: {
    name: "Strang 6.2, problem 20, at s = 2",
    B: [
      [0, 2, 0],
      [2, 3, 3],
      [0, 3, 6],
    ],
  },
};

function minors(B: M3, s: number): [number, number, number] {
  const a = B.map((row, i) => row.map((v, j) => v + (i === j ? s : 0)));
  const d1 = a[0][0];
  const d2 = a[0][0] * a[1][1] - a[0][1] * a[1][0];
  const d3 =
    a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) -
    a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) +
    a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  return [d1, d2, d3];
}

const tol = 1e-9;
const sign = (v: number) => (v > tol ? "+" : v < -tol ? "−" : "0");
const colour = (v: number) =>
  v > tol ? "var(--success)" : v < -tol ? "var(--error)" : "currentColor";

/** Strang 6.2 (tests I to IV), Treil 7.4 (Sylvester's criterion): for A = B + sI, the eigenvalues, the upper left determinants and the pivots all turn positive at the same value of s. */
export function PdTests() {
  const [key, setKey] = useState("tri");
  const [s, setS] = useState(2);
  const B = PRESETS[key].B;
  const A = B.map((row, i) => row.map((v, j) => v + (i === j ? s : 0)));
  const lam = sym3eig(A);
  const [d1, d2, d3] = minors(B, s);
  const piv: (number | null)[] = [
    d1,
    Math.abs(d1) > tol ? d2 / d1 : null,
    Math.abs(d2) > tol ? d3 / d2 : null,
  ];
  const mu = sym3eig(B);
  const threshold = -mu[0];
  const allPos = lam[0] > tol;
  const allPosMinors = d1 > tol && d2 > tol && d3 > tol;
  const allPosPivots = piv.every((p) => p !== null && p > tol);
  const verdict = allPos
    ? "positive definite"
    : lam[0] > -tol
      ? "positive semidefinite but not definite"
      : "not positive semidefinite";
  const row = (name: string, vals: (number | null)[]) => (
    <p className="mono-line">
      {name}:{" "}
      {vals.map((v, i) => (
        <span
          key={i}
          style={{ color: v === null ? "currentColor" : colour(v) }}
        >
          {v === null ? "breaks down" : fmt(v)}
          {i < vals.length - 1 ? ",  " : ""}
        </span>
      ))}
    </p>
  );
  const fs = [0, 1, 2].map((k) => (t: number) => minors(B, t)[k]);
  const styles = ["6 0", "6 3", "2 3"];

  return (
    <Viz label="Three tests that switch together">
      <Controls>
        <Choice
          label="matrix B"
          options={Object.entries(PRESETS).map(([v, p]) => ({
            value: v,
            label: p.name,
          }))}
          value={key}
          onChange={setKey}
        />
        <Stepper
          label="shift s"
          value={s}
          min={-3}
          max={5}
          step={0.25}
          onChange={setS}
          format={(v) => fmt(v)}
        />
      </Controls>
      <p className="mono-line">
        A = B + sI = [{A.map((r) => r.map((v) => fmt(v)).join(", ")).join("; ")}
        ]
      </p>
      {row("eigenvalues", lam)}
      {row("upper left determinants", [d1, d2, d3])}
      {row("pivots", piv)}
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-3}
          xmax={5}
          ymin={-8}
          ymax={8}
          width={460}
          height={300}
          label="the three upper left determinants of B + sI as functions of s, with the current s marked"
        >
          {(sc) => (
            <>
              <rect
                x={sc.x(threshold)}
                y={sc.y(8)}
                width={Math.max(0, sc.x(5) - sc.x(threshold))}
                height={sc.y(-8) - sc.y(8)}
                fill="var(--success)"
                fillOpacity={0.08}
              />
              {fs.map((f, k) => (
                <path
                  key={k}
                  d={curve(f, -3, 5, sc, 300, 1e3)}
                  fill="none"
                  stroke="var(--link)"
                  strokeWidth={2}
                  strokeDasharray={styles[k]}
                />
              ))}
              <line
                x1={sc.x(s)}
                x2={sc.x(s)}
                y1={sc.y(-8)}
                y2={sc.y(8)}
                stroke="var(--error)"
                strokeWidth={1.5}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Solid, dashed and dotted curves: the 1 × 1, 2 × 2 and 3 × 3 upper left
        determinants of B + sI. The shaded region is s &gt; {fmt(threshold)},
        where the smallest eigenvalue is positive. Signs now: eigenvalues{" "}
        {lam.map(sign).join(" ")}, determinants{" "}
        {[d1, d2, d3].map(sign).join(" ")}. So A is {verdict}.{" "}
        {allPos === allPosMinors && allPos === allPosPivots
          ? "The three tests agree, as they must."
          : "The tests disagree only because a zero has appeared: the strict tests need every number positive."}
      </Readout>
    </Viz>
  );
}
