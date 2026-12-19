"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Term = "1" | "k" | "k2" | "2k" | "neg";
type Cond = "all" | "odd" | "prime" | "div" | "square";

const TERMS: Record<Term, { label: string; f: (k: number) => number }> = {
  "1": { label: "1", f: () => 1 },
  k: { label: "k", f: (k) => k },
  k2: { label: "k²", f: (k) => k * k },
  "2k": { label: "2^k", f: (k) => 2 ** k },
  neg: { label: "(−1)^k k", f: (k) => (k % 2 ? -k : k) },
};

const isPrime = (k: number) => {
  if (k < 2) return false;
  for (let d = 2; d * d <= k; d++) if (k % d === 0) return false;
  return true;
};

/** Σ over 1 ≤ k ≤ n with an extra condition, written with Iverson brackets: Σ a_k [P(k)]. */
export function SigmaSum() {
  const [n, setN] = useState(12);
  const [term, setTerm] = useState<Term>("k");
  const [cond, setCond] = useState<Cond>("odd");
  const P: Record<Cond, { label: string; test: (k: number) => boolean }> = {
    all: { label: "every k", test: () => true },
    odd: { label: "k odd", test: (k) => k % 2 === 1 },
    prime: { label: "k prime", test: isPrime },
    div: { label: `k divides ${n}`, test: (k) => n % k === 0 },
    square: { label: "k a square", test: (k) => Number.isInteger(Math.sqrt(k)) },
  };
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const used = ks.filter(P[cond].test);
  const total = used.reduce((s, k) => s + TERMS[term].f(k), 0);
  return (
    <Viz label="sums with conditions">
      <Controls>
        <Stepper label="n" value={n} min={1} max={30} onChange={setN} />
        <Choice
          label="term"
          value={term}
          onChange={setTerm}
          options={(Object.keys(TERMS) as Term[]).map((t) => ({ value: t, label: TERMS[t].label }))}
        />
        <Choice
          label="condition"
          value={cond}
          onChange={setCond}
          options={(Object.keys(P) as Cond[]).map((c) => ({ value: c, label: P[c].label }))}
        />
      </Controls>
      <div className="viz-grid" style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "center" }}>
        {ks.map((k) => {
          const on = P[cond].test(k);
          return (
            <span key={k} className={on ? "viz-cell hot" : "viz-cell"} style={{ minWidth: 34, textAlign: "center", opacity: on ? 1 : 0.35 }}>
              {k}
              <br />[{on ? 1 : 0}]
            </span>
          );
        })}
      </div>
      <p className="mono-line">
        {used.length ? used.map((k) => `${TERMS[term].f(k)}`).join(" + ").replace(/\+ -/g, "− ") : "(empty sum)"} = {total}
      </p>
      <Readout>
        {`Σ ${TERMS[term].label} [${P[cond].label}] over 1 ≤ k ≤ ${n}: ${used.length} of the ${n} brackets are 1, the rest are 0 and wipe out their terms. The sum is ${total}.${used.length === 0 ? " A sum with no terms is 0." : ""}`}
      </Readout>
    </Viz>
  );
}
