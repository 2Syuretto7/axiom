"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz, gcd } from "./parts";

type Kind = "sum" | "first" | "six" | "differ";

const test: Record<Kind, (a: number, b: number, s: number) => boolean> = {
  sum: (a, b, s) => a + b === s,
  first: (a, _b, s) => a === Math.min(6, s),
  six: (a, b) => a === 6 || b === 6,
  differ: (a, b) => a !== b,
};
const options: { value: Kind; label: string }[] = [
  { value: "sum", label: "total is s" },
  { value: "first", label: "first die is s" },
  { value: "six", label: "at least one 6" },
  { value: "differ", label: "dice differ" },
];
const frac = (a: number, b: number) => {
  const g = gcd(a, b) || 1;
  return `${a}/${b}${g > 1 ? ` = ${a / g}/${b / g}` : ""} ≈ ${(a / b).toFixed(3)}`;
};

/** Ross 3.2 and problems 3.1 to 3.4: conditioning on B throws away every outcome outside B, and what is left is counted afresh. */
export function DiceCondition() {
  const [A, setA] = useState<Kind>("six");
  const [B, setB] = useState<Kind>("sum");
  const [s, setS] = useState(8);
  const [t, setT] = useState(6);
  const inA = (i: number, j: number) => test[A](i, j, t);
  const inB = (i: number, j: number) => test[B](i, j, s);
  let nA = 0;
  let nB = 0;
  let nAB = 0;
  for (let i = 1; i <= 6; i++)
    for (let j = 1; j <= 6; j++) {
      if (inA(i, j)) nA++;
      if (inB(i, j)) nB++;
      if (inA(i, j) && inB(i, j)) nAB++;
    }
  return (
    <Viz label="conditioning on two dice">
      <Controls>
        <Choice label="event A" value={A} onChange={setA} options={options.map((o) => ({ ...o, label: `A: ${o.label}` }))} />
        {A === "sum" || A === "first" ? <Stepper label="s for A" value={A === "first" ? Math.min(6, t) : t} min={A === "sum" ? 2 : 1} max={A === "sum" ? 12 : 6} onChange={setT} /> : null}
      </Controls>
      <Controls>
        <Choice label="given event B" value={B} onChange={setB} options={options.map((o) => ({ ...o, label: `B: ${o.label}` }))} />
        {B === "sum" || B === "first" ? <Stepper label="s for B" value={B === "first" ? Math.min(6, s) : s} min={B === "sum" ? 2 : 1} max={B === "sum" ? 12 : 6} onChange={setS} /> : null}
      </Controls>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 44px)", gap: 3, justifyContent: "center" }}>
        {Array.from({ length: 36 }, (_, k) => {
          const i = Math.floor(k / 6) + 1;
          const j = (k % 6) + 1;
          return (
            <div
              key={k}
              style={{
                height: 30,
                lineHeight: "30px",
                textAlign: "center",
                fontSize: 12,
                opacity: inB(i, j) ? 1 : 0.22,
                border: "1px solid var(--link)",
                background: inA(i, j) ? "var(--link)" : "none",
                color: inA(i, j) ? "var(--canvas)" : "inherit",
              }}
            >
              {i}, {j}
            </div>
          );
        })}
      </div>
      <Readout>
        Filled cells are in A, and cells outside B are faded. Before the news, P(A) = {frac(nA, 36)}.{" "}
        {nB === 0 ? "B is impossible with this choice, so there is nothing to condition on." : `Given B, only ${nB} of the 36 outcomes survive, and ${nAB} of them are in A, so P(A | B) = ${frac(nAB, nB)}.`}{" "}
        {nB > 0 && nA > 0 ? `The other way round, P(B | A) = ${frac(nAB, nA)}.` : ""}
      </Readout>
    </Viz>
  );
}
