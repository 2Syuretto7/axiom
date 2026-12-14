"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Rec = {
  label: string;
  start: number;
  first: string;
  rule: string;
  a0: number;
  step: (a: number, n: number) => number;
  guess: string;
  closed: ((n: number) => number) | null;
  show: (x: number) => string;
  note: string;
};

const frac = (x: number) => {
  for (let d = 1; d <= 400; d++) {
    const nn = Math.round(x * d);
    if (Math.abs(nn / d - x) < 1e-12) return d === 1 ? String(nn) : `${nn}/${d}`;
  }
  return x.toFixed(6);
};
const plain = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(6));

const RECS: Record<string, Rec> = {
  fact: {
    label: "n!",
    start: 0,
    first: "a₀ = 1",
    rule: "aₙ₊₁ = (n + 1)·aₙ",
    a0: 1,
    step: (a, n) => (n + 1) * a,
    guess: "n·(n − 1)⋯1",
    closed: (n) => {
      let p = 1;
      for (let i = 2; i <= n; i++) p *= i;
      return p;
    },
    show: plain,
    note: "The factorial: the recursion replaces the dots in n·(n − 1)⋯1.",
  },
  ex3: {
    label: "2aₙ + 1",
    start: 0,
    first: "a₀ = 0",
    rule: "aₙ₊₁ = 2aₙ + 1",
    a0: 0,
    step: (a) => 2 * a + 1,
    guess: "2ⁿ − 1",
    closed: (n) => 2 ** n - 1,
    show: plain,
    note: "Example 3: compute, guess 2ⁿ − 1, then prove the guess by induction.",
  },
  ex15: {
    label: "2aₙ + n",
    start: 0,
    first: "a₀ = 0",
    rule: "aₙ₊₁ = 2aₙ + n",
    a0: 0,
    step: (a, n) => 2 * a + n,
    guess: "2ⁿ − n − 1",
    closed: (n) => 2 ** n - n - 1,
    show: plain,
    note: "Exercise 15. The guess is given; the table only checks it, the induction proves it.",
  },
  ex17: {
    label: "aₙ/(aₙ + 1)",
    start: 1,
    first: "a₁ = 1",
    rule: "aₙ₊₁ = aₙ/(aₙ + 1)",
    a0: 1,
    step: (a) => a / (a + 1),
    guess: "1/n",
    closed: (n) => 1 / n,
    show: frac,
    note: "Exercise 17. Here the sequence starts at a₁.",
  },
  ex20: {
    label: "aₙ² + 1/4",
    start: 0,
    first: "a₀ = 0",
    rule: "aₙ₊₁ = aₙ² + 1/4",
    a0: 0,
    step: (a) => a * a + 0.25,
    guess: "no simple formula",
    closed: null,
    show: (x) => x.toFixed(6),
    note: "Exercise 20. The terms creep up towards 1/2 and never reach it. Proving 0 < aₙ < 1 directly fails; proving the stronger 0 < aₙ < 1/2 works.",
  },
};

/** A recursively defined sequence: compute it term by term, and compare with a guessed formula. */
export function Recurrence() {
  const [key, setKey] = useState("ex3");
  const [rows, setRows] = useState(8);
  const r = RECS[key];
  const terms: { n: number; a: number }[] = [];
  let a = r.a0;
  for (let i = 0; i < rows; i++) {
    const n = r.start + i;
    terms.push({ n, a });
    a = r.step(a, n);
  }
  const allMatch = r.closed ? terms.every(({ n, a }) => Math.abs(a - r.closed!(n)) < 1e-9 * Math.max(1, Math.abs(a))) : null;
  return (
    <Viz>
      <Controls>
        <Choice label="Sequence" value={key} onChange={setKey} options={Object.entries(RECS).map(([v, q]) => ({ value: v, label: q.label }))} />
        <Stepper label="Terms" value={rows} min={3} max={14} onChange={setRows} />
      </Controls>
      <p style={{ textAlign: "center", margin: "6px 0" }}>
        {r.first}; for every n ≥ {r.start}, {r.rule}.
      </p>
      <table className="rc-table">
        <thead>
          <tr>
            <th scope="col">n</th>
            <th scope="col">aₙ from the recursion</th>
            <th scope="col">{r.closed ? `guess: ${r.guess}` : "distance below 1/2"}</th>
          </tr>
        </thead>
        <tbody>
          {terms.map(({ n, a }) => (
            <tr key={n}>
              <td>{n}</td>
              <td>{r.show(a)}</td>
              <td className={r.closed && Math.abs(a - r.closed(n)) > 1e-9 * Math.max(1, Math.abs(a)) ? "rc-bad" : undefined}>{r.closed ? r.show(r.closed(n)) : (0.5 - a).toFixed(6)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {r.closed
          ? allMatch
            ? `The guess ${r.guess} matches all ${rows} terms. That is evidence, not proof: the proof is an induction whose step uses the recursion once.`
            : `The guess fails somewhere.`
          : `Every term shown is between 0 and 1/2.`}{" "}
        {r.note}
      </Readout>
    </Viz>
  );
}
