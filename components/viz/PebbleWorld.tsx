"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const EQUAL = Array.from({ length: 12 }, () => 1);
const UNEQUAL = [1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 2, 2];

/** Blitzstein and Hwang 1.2 and 1.6: a sample space as twelve pebbles. Each press moves a pebble through four states: in neither event, in A, in B, in both. */
export function PebbleWorld() {
  const [state, setState] = useState<number[]>([1, 1, 3, 2, 2, 0, 1, 0, 0, 2, 0, 0]);
  const [kind, setKind] = useState<"equal" | "unequal">("equal");
  const mass = kind === "equal" ? EQUAL : UNEQUAL;
  const total = mass.reduce((a, b) => a + b, 0);
  const sum = (ok: (s: number) => boolean) => mass.reduce((a, m, i) => a + (ok(state[i]) ? m : 0), 0);
  const inA = sum((s) => (s & 1) !== 0);
  const inB = sum((s) => (s & 2) !== 0);
  const both = sum((s) => s === 3);
  const either = sum((s) => s !== 0);
  const names = ["neither", "A only", "B only", "A and B"];
  return (
    <Viz label="Pebble World">
      <Controls>
        <Choice
          label="masses"
          value={kind}
          onChange={setKind}
          options={[
            { value: "equal", label: "equal masses" },
            { value: "unequal", label: "unequal masses" },
          ]}
        />
      </Controls>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(44px, 72px))", gap: 8, justifyContent: "center" }}>
        {state.map((s, i) => {
          const d = 20 + 7 * Math.sqrt(mass[i]) * (kind === "equal" ? 1.6 : 1);
          return (
            <button
              key={i}
              type="button"
              aria-label={`Pebble ${i + 1}, mass ${mass[i]}, in ${names[s]}. Press to change.`}
              onClick={() => setState(state.map((v, j) => (j === i ? (v + 1) % 4 : v)))}
              style={{ height: 60, display: "grid", placeItems: "center", background: "none", border: "1px solid var(--hairline, currentColor)", cursor: "pointer", color: "inherit" }}
            >
              <span
                style={{
                  width: d,
                  height: d,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 11,
                  border: "1.5px solid currentColor",
                  background: s === 1 ? "var(--link)" : s === 2 ? "var(--success)" : s === 3 ? "var(--error)" : "none",
                  color: s === 0 ? "inherit" : "var(--canvas)",
                }}
              >
                {["", "A", "B", "AB"][s]}
              </span>
            </button>
          );
        })}
      </div>
      <Readout>
        P(A) = {inA}/{total}, P(B) = {inB}/{total}, P(A ∩ B) = {both}/{total}, P(A ∪ B) = {either}/{total}. Check: {inA} + {inB} − {both} = {inA + inB - both}.
        {kind === "equal" ? " All pebbles weigh the same, so a probability is a count divided by 12." : " Now a probability is a mass divided by the total mass, and counting pebbles no longer works."}
      </Readout>
    </Viz>
  );
}
