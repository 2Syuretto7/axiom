"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Op = "times" | "plus";

/** Arithmetic on {0, 1, ..., n − 1} with remainders mod n: a field exactly when every non-zero row of the multiplication table contains a 1. */
export function FiniteFieldTables() {
  const [n, setN] = useState(5);
  const [op, setOp] = useState<Op>("times");
  const els = Array.from({ length: n }, (_, k) => k);
  const val = (a: number, b: number) => (op === "times" ? (a * b) % n : (a + b) % n);
  const noInverse = els.filter((a) => a !== 0 && !els.some((b) => (a * b) % n === 1));
  const zeroDivisors = els.filter((a) => a !== 0 && els.some((b) => b !== 0 && (a * b) % n === 0));
  const isField = noInverse.length === 0;
  const target = op === "times" ? 1 : 0;
  const bad = (a: number) => op === "times" && noInverse.includes(a);
  return (
    <Viz label="Remainder arithmetic as a field">
      <Controls>
        <Stepper label="n" value={n} min={2} max={12} onChange={setN} />
        <Choice<Op> label="Table" value={op} onChange={setOp} options={[{ value: "times", label: "Multiplication" }, { value: "plus", label: "Addition" }]} />
      </Controls>
      <table className="viz-table">
        <thead>
          <tr>
            <th>{op === "times" ? "·" : "+"}</th>
            {els.map((b) => (
              <th key={b}>{b}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {els.map((a) => (
            <tr key={a}>
              <th style={bad(a) ? { color: "var(--error)" } : undefined}>{a}</th>
              {els.map((b) => {
                const v = val(a, b);
                const hit = v === target && (op === "plus" || a !== 0);
                const zd = op === "times" && v === 0 && a !== 0 && b !== 0;
                return (
                  <td key={b} className={hit ? "hot" : undefined} style={zd ? { color: "var(--error)", fontWeight: 600 } : undefined}>
                    {v}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        {isField ? `every non-zero row has a 1: {0, ..., ${n - 1}} mod ${n} is a field` : `no inverse for ${noInverse.join(", ")} · zero divisors ${zeroDivisors.join(", ")}: not a field`}
      </p>
      <Readout>
        {isField
          ? `Every non-zero element a has some b with a·b leaving remainder 1, so every condition for a field holds. Adding 1 to itself ${n} times gives 0, so no choice of positive elements can make this an ordered field: 1 would have to be positive, hence 1 + 1, and so on up to 0.`
          : `The product of non-zero elements can be 0 here (shown in red), since ${n} is not prime. If a·b = 0 with b ≠ 0 and a had an inverse, then b = a⁻¹·a·b = 0. So ${noInverse.join(", ")} cannot have inverses, and condition (5) fails.`}
      </Readout>
    </Viz>
  );
}
