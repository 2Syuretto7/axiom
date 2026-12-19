"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const GAMMA = 0.5772156649015329;

function harmonic(n: number): number {
  let s = 0;
  for (let k = n; k >= 1; k--) s += 1 / k;
  return s;
}

function icbrt(N: number): number {
  let k = Math.round(Math.cbrt(N));
  while (k ** 3 > N) k--;
  while ((k + 1) ** 3 <= N) k++;
  return k;
}

type Row = { n: number; exact: number; approx: number; err: number; scaled: number };
type Case = { label: string; ns: number[]; exact: (n: number) => number; approx: (n: number) => number; relative: boolean; scale: (n: number) => number; scaleName: string; note: string };

const CASES: Record<string, Case> = {
  h1: {
    label: "Hₙ ≈ ln n + γ",
    ns: [10, 100, 1000, 10000, 100000],
    exact: harmonic,
    approx: (n) => Math.log(n) + GAMMA,
    relative: false,
    scale: (n) => n,
    scaleName: "error × n",
    note: "The error times n settles near 1/2: the error is O(1/n), and in fact about 1/(2n).",
  },
  h2: {
    label: "Hₙ ≈ ln n + γ + 1/(2n)",
    ns: [10, 100, 1000, 10000],
    exact: harmonic,
    approx: (n) => Math.log(n) + GAMMA + 1 / (2 * n),
    relative: false,
    scale: (n) => n * n,
    scaleName: "error × n²",
    note: "One more term and the error drops to O(1/n²); the scaled error settles near −1/12.",
  },
  stirling: {
    label: "n! ≈ √(2πn)(n/e)ⁿ",
    ns: [1, 2, 5, 10, 20, 50, 100, 170],
    exact: (n) => {
      let p = 1;
      for (let k = 2; k <= n; k++) p *= k;
      return p;
    },
    approx: (n) => Math.sqrt(2 * Math.PI * n) * (n / Math.E) ** n,
    relative: true,
    scale: (n) => n,
    scaleName: "relative error × n",
    note: "Here it is the relative error that is small: (exact − approx)/exact times n settles near 1/12, so n! = √(2πn)(n/e)ⁿ(1 + O(1/n)).",
  },
  wheel: {
    label: "W ≈ (3/2)N^(2/3)",
    ns: [1000, 10 ** 4, 10 ** 5, 10 ** 6, 10 ** 7, 10 ** 8, 10 ** 9],
    exact: (N) => {
      const K = icbrt(N);
      return Math.floor(N / K) + (K * K) / 2 + (5 * K) / 2 - 3;
    },
    approx: (N) => 1.5 * N ** (2 / 3),
    relative: false,
    scale: (N) => N ** (-1 / 3),
    scaleName: "error ÷ N^(1/3)",
    note: "The casino's winning numbers of L1.5.3.2: the error wanders but stays bounded when divided by N^(1/3), which is all that W = (3/2)N^(2/3) + O(N^(1/3)) claims.",
  },
};

const fmt = (v: number) => (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(4) : v.toPrecision(7));

export function AsymptoticError() {
  const [c, setC] = useState("h1");
  const cs = CASES[c];
  const rows: Row[] = cs.ns.map((n) => {
    const exact = cs.exact(n);
    const approx = cs.approx(n);
    const err = cs.relative ? (exact - approx) / exact : exact - approx;
    return { n, exact, approx, err, scaled: err * cs.scale(n) };
  });
  return (
    <Viz label="watching an O term">
      <Controls>
        <Choice label="approximation" value={c} onChange={setC} options={Object.entries(CASES).map(([v, x]) => ({ value: v, label: x.label }))} />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>n</th>
            <th>exact</th>
            <th>approximation</th>
            <th>{cs.relative ? "relative error" : "error"}</th>
            <th>{cs.scaleName}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n}>
              <td>{r.n.toLocaleString("en-IN")}</td>
              <td>{fmt(r.exact)}</td>
              <td>{fmt(r.approx)}</td>
              <td>{fmt(r.err)}</td>
              <td className="hot">{r.scaled.toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>{cs.note}</Readout>
    </Viz>
  );
}
