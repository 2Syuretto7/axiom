"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Eq = {
  label: string;
  g: (y: number) => number;
  /** All real solutions y of g(y) = x. */
  solve: (x: number) => number[];
  jump: number;
  note: string;
};

const cubicRoots = (x: number) => {
  // Roots of y³ − y − x = 0: scan for sign changes, then refine by bisection.
  const h = (y: number) => y * y * y - y - x;
  const out: number[] = [];
  const N = 4000;
  for (let i = 0; i < N; i++) {
    let a = -4 + (8 * i) / N;
    let b = -4 + (8 * (i + 1)) / N;
    if (h(a) === 0) out.push(a);
    else if (h(a) * h(b) < 0) {
      for (let k = 0; k < 60; k++) {
        const m = (a + b) / 2;
        if (h(a) * h(m) <= 0) b = m;
        else a = m;
      }
      out.push((a + b) / 2);
    }
  }
  return out;
};

const EQS: Record<string, Eq> = {
  frac: {
    label: "2y/(y + 1) = x",
    g: (y) => (2 * y) / (y + 1),
    solve: (x) => (x === 2 ? [] : [x / (2 - x)]),
    jump: 4,
    note: "Example 2: for x ≠ 2 the solution is y = x/(2 − x). The curve never reaches height 2.",
  },
  square: {
    label: "y² = x",
    g: (y) => y * y,
    solve: (x) => (x < 0 ? [] : x === 0 ? [0] : [-Math.sqrt(x), Math.sqrt(x)]),
    jump: Infinity,
    note: "Existence fails for x < 0, and uniqueness fails for x > 0. Only x = 0 has exactly one y.",
  },
  recip: {
    label: "y + 1/y = x",
    g: (y) => y + 1 / y,
    solve: (x) => {
      const d = x * x - 4;
      if (d < 0) return [];
      if (d === 0) return [x / 2];
      return [(x - Math.sqrt(d)) / 2, (x + Math.sqrt(d)) / 2];
    },
    jump: 4,
    note: "Exercise 7 of L1.1.3.3 proved existence for x > 2. Uniqueness fails there: y and 1/y both work.",
  },
  cubic: {
    label: "y³ − y = x",
    g: (y) => y * y * y - y,
    solve: cubicRoots,
    jump: Infinity,
    note: "Existence always holds. Uniqueness holds only when the line clears the hump, roughly |x| > 0.385.",
  },
};

/** How many y solve g(y) = x? A horizontal line at height x meets the graph of g once, never, or more often. */
export function Unique({ eq = "frac" }: { eq?: string }) {
  const [key, setKey] = useState(eq in EQS ? eq : "frac");
  const [x, setX] = useState(1);
  const e = EQS[key];
  const sols = e.solve(x);
  const inFrame = sols.filter((y) => Math.abs(y) <= 5);
  const list = sols.map((y) => `y = ${fmt(y)}`).join(" and ");
  const verdict =
    sols.length === 0
      ? `No y works, so existence fails: ∃y fails, and so does ∃!y.`
      : sols.length === 1
        ? `Exactly one y works: ${list}. Existence and uniqueness both hold, so ∃!y is true for this x.`
        : `${sols.length === 2 ? "Two" : "Three"} values work: ${list}. Existence holds, but uniqueness fails, so ∃!y is false for this x.`;
  return (
    <Viz>
      <Controls>
        <Choice
          label="Equation"
          value={key}
          onChange={(v) => setKey(v)}
          options={Object.entries(EQS).map(([v, q]) => ({ value: v, label: q.label }))}
        />
        <Stepper label="x" value={x} min={-4} max={4} step={0.25} onChange={setX} format={(n) => fmt(n)} />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-5} ymax={5} width={420} height={360} label={`The graph of ${e.label.split(" = ")[0]} against y, with a horizontal line at height x`}>
        {(s) => (
          <>
            <path d={curve(e.g, -5, 5, s, 1200, 40, e.jump)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <line x1={s.x(-5)} x2={s.x(5)} y1={s.y(x)} y2={s.y(x)} stroke="var(--ink-faint)" strokeDasharray="6 4" strokeWidth={1.5} />
            {inFrame.map((y) => (
              <circle key={y} cx={s.x(y)} cy={s.y(x)} r={6} fill="var(--canvas)" stroke="var(--success)" strokeWidth={3} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {verdict}
        {sols.length > inFrame.length ? " (Some of these lie off the picture.)" : ""} {e.note}
      </Readout>
    </Viz>
  );
}
