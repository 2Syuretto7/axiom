"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Kind = "sum" | "max" | "diff" | "gap";
const f: Record<Kind, (a: number, b: number) => number> = {
  sum: (a, b) => a + b,
  max: (a, b) => Math.max(a, b),
  diff: (a, b) => a - b,
  gap: (a, b) => Math.abs(a - b),
};
const range: Record<Kind, [number, number]> = { sum: [2, 12], max: [1, 6], diff: [-5, 5], gap: [0, 5] };

/** Blitzstein and Hwang, Examples 3.1.2 and 3.2.5: a random variable writes a number on each outcome, and its PMF collects the outcomes with the same number. */
export function RvPmf() {
  const [kind, setKind] = useState<Kind>("sum");
  const [at, setAt] = useState(8);
  const [lo, hi] = range[kind];
  const x = Math.min(hi, Math.max(lo, at));
  const counts = new Map<number, number>();
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) counts.set(f[kind](a, b), (counts.get(f[kind](a, b)) ?? 0) + 1);
  const values = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  return (
    <Viz label="from outcomes to a distribution">
      <Controls>
        <Choice
          label="random variable"
          value={kind}
          onChange={setKind}
          options={[
            { value: "sum", label: "X = total" },
            { value: "max", label: "X = larger" },
            { value: "diff", label: "X = first − second" },
            { value: "gap", label: "X = distance apart" },
          ]}
        />
        <Stepper label="value x" value={x} min={lo} max={hi} onChange={setAt} />
      </Controls>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 44px)", gap: 3, justifyContent: "center", marginBottom: 10 }}>
        {Array.from({ length: 36 }, (_, k) => {
          const v = f[kind](Math.floor(k / 6) + 1, (k % 6) + 1);
          return (
            <div
              key={k}
              title={`dice ${Math.floor(k / 6) + 1}, ${(k % 6) + 1}`}
              style={{ height: 28, lineHeight: "28px", textAlign: "center", fontSize: 13, border: "1px solid var(--link)", background: v === x ? "var(--error)" : "none", color: v === x ? "var(--canvas)" : "inherit" }}
            >
              {v}
            </div>
          );
        })}
      </div>
      <Bars bars={values.map((v) => ({ x: v, h: (counts.get(v) ?? 0) / 36, hot: v === x }))} label="Probability mass function of X" height={150} />
      <Readout>
        Each cell is one of the 36 outcomes (row: first die, column: second die), with the value of X written on it. The event X = {x} is the {counts.get(x) ?? 0} red cells, so P(X = {x}) = {counts.get(x) ?? 0}/36.
      </Readout>
    </Viz>
  );
}
