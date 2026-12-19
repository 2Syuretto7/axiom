"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Rule = [string, string, string, string, "L" | "R"];
type Machine = { label: string; rules: Rule[]; inputs: string[]; does: string };

const MACHINES: Record<string, Machine> = {
  pair: {
    label: "first pair of 1s to 0s (Rosen, example 1)",
    rules: [
      ["s0", "0", "s0", "0", "R"],
      ["s0", "1", "s1", "1", "R"],
      ["s0", "B", "s3", "B", "R"],
      ["s1", "0", "s0", "0", "R"],
      ["s1", "1", "s2", "0", "L"],
      ["s1", "B", "s3", "B", "R"],
      ["s2", "1", "s3", "0", "R"],
    ],
    inputs: ["010110", "1010", "0111"],
    does: "changes the first pair of consecutive 1s to 0s",
  },
  equal: {
    label: "recognize 0^n 1^n (Rosen, example 3)",
    rules: [
      ["s0", "0", "s1", "M", "R"],
      ["s1", "0", "s1", "0", "R"],
      ["s1", "1", "s1", "1", "R"],
      ["s1", "M", "s2", "M", "L"],
      ["s1", "B", "s2", "B", "L"],
      ["s2", "1", "s3", "M", "L"],
      ["s3", "1", "s3", "1", "L"],
      ["s3", "0", "s4", "0", "L"],
      ["s3", "M", "s5", "M", "R"],
      ["s4", "0", "s4", "0", "L"],
      ["s4", "M", "s0", "M", "R"],
      ["s5", "M", "s6", "M", "R"],
    ],
    inputs: ["000111", "0011", "00111", "0101"],
    does: "halts in the final state s6 exactly when the input is 0^n 1^n with n at least 1",
  },
  add: {
    label: "add in unary (Rosen, example 4)",
    rules: [
      ["s0", "1", "s1", "B", "R"],
      ["s1", "*", "s3", "B", "R"],
      ["s1", "1", "s2", "B", "R"],
      ["s2", "1", "s2", "1", "R"],
      ["s2", "*", "s3", "1", "R"],
    ],
    inputs: ["111*11", "1*1111", "11*1"],
    does: "turns the unary codes of m and n (m + 1 and n + 1 ones) into the code of m + n",
  },
  inc: {
    label: "add 1 in binary",
    rules: [
      ["s0", "0", "s0", "0", "R"],
      ["s0", "1", "s0", "1", "R"],
      ["s0", "B", "s1", "B", "L"],
      ["s1", "1", "s1", "0", "L"],
      ["s1", "0", "s2", "1", "L"],
      ["s1", "B", "s2", "1", "L"],
    ],
    inputs: ["1011", "111", "100"],
    does: "adds 1 to a binary number: it walks to the last digit, then turns trailing 1s into 0s and the next digit into 1",
  },
  beaver: {
    label: "two-state busy beaver",
    rules: [
      ["A", "B", "B", "1", "R"],
      ["A", "1", "B", "1", "L"],
      ["B", "B", "A", "1", "L"],
      ["B", "1", "H", "1", "R"],
    ],
    inputs: [""],
    does: "starts on a blank tape and prints four 1s before halting, the most any two-state machine can",
  },
};

type Config = { tape: Map<number, string>; pos: number; state: string; steps: number; halted: boolean };

/** Runs a Turing machine given by five-tuples for at most maxSteps steps (Rosen 13.5). */
export function runTuring(rules: Rule[], input: string, maxSteps: number): Config {
  const tape = new Map<number, string>();
  [...input].forEach((c, i) => tape.set(i, c));
  let pos = 0;
  let state = rules[0][0];
  let steps = 0;
  for (;;) {
    const read = tape.get(pos) ?? "B";
    const rule = rules.find((r) => r[0] === state && r[1] === read);
    if (!rule) return { tape, pos, state, steps, halted: true };
    if (steps === maxSteps) return { tape, pos, state, steps, halted: false };
    tape.set(pos, rule[3]);
    state = rule[2];
    pos += rule[4] === "R" ? 1 : -1;
    steps++;
  }
}

/** Rosen 13.5: step a Turing machine through its five-tuples and watch the tape and the head. */
export function TuringMachine() {
  const [key, setKey] = useState("equal");
  const [inputIdx, setInputIdx] = useState(0);
  const [steps, setSteps] = useState(0);
  const m = MACHINES[key];
  const input = m.inputs[inputIdx] ?? "";
  const c = runTuring(m.rules, input, steps);
  const final = !m.rules.some((r) => r[0] === c.state);
  const cells: number[] = [];
  for (let i = Math.min(-2, c.pos - 2); i <= Math.max(input.length + 1, c.pos + 2); i++) cells.push(i);
  const read = c.tape.get(c.pos) ?? "B";
  return (
    <Viz label="A Turing machine">
      <Controls>
        <Choice
          label="machine"
          options={Object.entries(MACHINES).map(([value, x]) => ({ value, label: x.label }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setInputIdx(0);
            setSteps(0);
          }}
        />
        {m.inputs.length > 1 ? (
          <Choice
            label="input"
            options={m.inputs.map((x, i) => ({ value: String(i), label: x }))}
            value={String(inputIdx)}
            onChange={(v) => {
              setInputIdx(Number(v));
              setSteps(0);
            }}
          />
        ) : null}
        <button type="button" className="viz-button" disabled={c.halted} onClick={() => setSteps(steps + 1)}>
          step
        </button>
        <button type="button" className="viz-button" disabled={c.halted} onClick={() => setSteps(runTuring(m.rules, input, 1000).steps)}>
          run to the end
        </button>
        <button type="button" className="viz-button" onClick={() => setSteps(0)}>
          start again
        </button>
      </Controls>
      <table className="viz-table viz-table-tight">
        <tbody>
          <tr>
            {cells.map((i) => (
              <td key={i} className={i === c.pos ? "hot" : undefined}>
                {c.tape.get(i) ?? "B"}
              </td>
            ))}
          </tr>
          <tr>
            {cells.map((i) => (
              <td key={i}>{i === c.pos ? c.state : ""}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="mono-line">
        {m.rules.map((r) => `(${r.join(", ")})`).join("  ")}
      </p>
      <Readout>
        {c.halted
          ? `After ${c.steps} steps the machine is in state ${c.state} reading ${read}, and no five-tuple starts with (${c.state}, ${read}), so it halts, in a ${final ? "final" : "non-final"} state. This machine ${m.does}.`
          : `Step ${c.steps}: the machine is in state ${c.state} reading ${read}, so it uses the five-tuple starting with (${c.state}, ${read}).`}
      </Readout>
    </Viz>
  );
}
