"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Pair = {
  label: string;
  f: (n: number) => number;
  fInv: (m: number) => number | null;
  fText: string;
  g: (n: number) => number;
  gInv: (m: number) => number | null;
  gText: string;
};

const PAIRS: Record<string, Pair> = {
  shift: {
    label: "n + 1, n + 1",
    f: (n) => n + 1,
    fInv: (m) => (m >= 1 ? m - 1 : null),
    fText: "f(n) = n + 1",
    g: (n) => n + 1,
    gInv: (m) => (m >= 1 ? m - 1 : null),
    gText: "g(n) = n + 1",
  },
  double: {
    label: "2n, 2n",
    f: (n) => 2 * n,
    fInv: (m) => (m % 2 === 0 ? m / 2 : null),
    fText: "f(n) = 2n",
    g: (n) => 2 * n,
    gInv: (m) => (m % 2 === 0 ? m / 2 : null),
    gText: "g(n) = 2n",
  },
  mixed: {
    label: "n + 1, 2n",
    f: (n) => n + 1,
    fInv: (m) => (m >= 1 ? m - 1 : null),
    fText: "f(n) = n + 1",
    g: (n) => 2 * n,
    gInv: (m) => (m % 2 === 0 ? m / 2 : null),
    gText: "g(n) = 2n",
  },
};

const ROWS = 16;

/**
 * The Cantor–Schröder–Bernstein construction on A = B = N.
 * A₁ = A \ Ran(g), Aₙ₊₁ = g(f(Aₙ)), X = ⋃Aₙ; h = f on X and g⁻¹ off X.
 * Membership in Aₖ is found by tracing back: a ← g ← b ← f ← a′ ← ...
 */
export function Csb() {
  const [key, setKey] = useState("mixed");
  const p = PAIRS[key];

  /** k with a ∈ Aₖ, or 0 if a ∉ X. Backward steps strictly decrease a, so this stops. */
  const level = (a: number): number => {
    let k = 1;
    let x = a;
    for (;;) {
      const b = p.gInv(x);
      if (b === null) return k;
      const prev = p.fInv(b);
      if (prev === null) return 0;
      x = prev;
      k++;
    }
  };

  const rows = Array.from({ length: ROWS }, (_, a) => {
    const k = level(a);
    return { a, k, h: k ? p.f(a) : (p.gInv(a) as number) };
  });

  // Check within a window: h is one-to-one on 0..ROWS−1, and which small b are hit.
  const big = Array.from({ length: 4 * ROWS }, (_, a) => {
    const k = level(a);
    return k ? p.f(a) : (p.gInv(a) as number);
  });
  const hits = new Set(big);
  const small = big.filter((v) => v < ROWS);
  const oneToOne = new Set(small).size === small.length;
  const firstMiss = Array.from({ length: ROWS }, (_, b) => b).find((b) => !hits.has(b));

  return (
    <Viz>
      <Controls>
        <Choice label="f and g" value={key} onChange={setKey} options={Object.entries(PAIRS).map(([v, q]) => ({ value: v, label: q.label }))} />
      </Controls>
      <p style={{ textAlign: "center", margin: "6px 0" }}>
        A = B = N. {p.fText} from A to B, {p.gText} from B to A; both one-to-one, neither onto.
      </p>
      <table className="rc-table pr-table">
        <thead>
          <tr>
            <th scope="col">a</th>
            <th scope="col">where a is</th>
            <th scope="col">h(a)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ a, k, h }) => (
            <tr key={a}>
              <td>{a}</td>
              <td className={k ? "pr-done" : undefined}>{k ? `X, in A${"₀₁₂₃₄₅₆₇₈₉"[k] ?? k}` : "Y"}</td>
              <td>{k ? `f(a) = ${h}` : `g⁻¹(a) = ${h}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`A₁ is everything g misses; each next Aₖ is the image of the last under g ∘ f. On X (shaded) h follows f, on Y it follows g backwards. `}
        {firstMiss === undefined && oneToOne
          ? `Every b from 0 to ${ROWS - 1} is h(a) for exactly one a, as the theorem promises.`
          : `Something has gone wrong in this window.`}
      </Readout>
    </Viz>
  );
}
