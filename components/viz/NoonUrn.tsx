"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

type Rule = "largest" | "smallest" | "random";

/** Ross 2.6, Example 6a: at step n, balls 10n − 9 to 10n go into the urn and one ball comes out. Which balls are there at noon depends on which one is taken. */
export function NoonUrn() {
  const [rule, setRule] = useState<Rule>("random");
  const [n, setN] = useState(5);
  const [seed, setSeed] = useState(1);
  const u = rng(seed);
  let urn: number[] = [];
  for (let s = 1; s <= n; s++) {
    for (let b = 10 * s - 9; b <= 10 * s; b++) urn.push(b);
    if (rule === "largest") urn = urn.filter((b) => b !== 10 * s);
    else if (rule === "smallest") urn = urn.filter((b) => b !== s);
    else {
      const i = Math.floor(u() * urn.length);
      urn = urn.filter((_, j) => j !== i);
    }
  }
  const inside = new Set(urn);
  let stay = 1;
  for (let s = 1; s <= n; s++) stay *= (9 * s) / (9 * s + 1);
  const p1 = rule === "largest" ? 1 : rule === "smallest" ? 0 : stay;
  return (
    <Viz label="the urn at noon">
      <Controls>
        <Choice
          label="ball taken out"
          value={rule}
          onChange={setRule}
          options={[
            { value: "largest", label: "take ball 10n" },
            { value: "smallest", label: "take ball n" },
            { value: "random", label: "take one at random" },
          ]}
        />
        <Stepper label="steps n" value={n} min={1} max={20} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another run
        </button>
      </Controls>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 2, maxWidth: 520, margin: "0 auto", fontSize: 9, textAlign: "center" }}>
        {Array.from({ length: 200 }, (_, i) => i + 1).map((b) => (
          <div key={b} style={{ padding: "3px 0", opacity: b > 10 * n ? 0.12 : inside.has(b) ? 1 : 0.35, background: inside.has(b) ? "var(--link)" : "none", color: inside.has(b) ? "var(--canvas)" : "inherit" }}>
            {b}
          </div>
        ))}
      </div>
      <Readout>
        After {n} {n === 1 ? "step" : "steps"} the urn holds {urn.length} balls, whichever rule is used. The probability that ball 1 is still inside is {p1.toFixed(4)}.{" "}
        {rule === "largest"
          ? "It is never taken, so at noon the urn holds infinitely many balls."
          : rule === "smallest"
            ? "Every ball n is taken at step n, so at noon the urn is empty."
            : "It falls towards 0 as n grows, though slowly, and the same is true of every ball: at noon the urn is empty with probability 1."}
      </Readout>
    </Viz>
  );
}
