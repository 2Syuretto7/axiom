"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Machine = { label: string; states: string[]; inputs: string[]; delta: Record<string, Record<string, [string, string]>>; meaning: Record<string, string> };

const MACHINES: Record<string, Machine> = {
  delay: {
    label: "unit delay",
    states: ["s0", "s1"],
    inputs: ["0", "1"],
    delta: {
      s0: { "0": ["s0", "0"], "1": ["s1", "0"] },
      s1: { "0": ["s0", "1"], "1": ["s1", "1"] },
    },
    meaning: { s0: "last input was 0 (or none yet)", s1: "last input was 1" },
  },
  adder: {
    label: "serial adder (bit pairs xy, last bits first)",
    states: ["s0", "s1"],
    inputs: ["00", "01", "10", "11"],
    delta: {
      s0: { "00": ["s0", "0"], "01": ["s0", "1"], "10": ["s0", "1"], "11": ["s1", "0"] },
      s1: { "00": ["s0", "1"], "01": ["s1", "0"], "10": ["s1", "0"], "11": ["s1", "1"] },
    },
    meaning: { s0: "no carry", s1: "carry 1" },
  },
  three: {
    label: "three 1s in a row",
    states: ["s0", "s1", "s2"],
    inputs: ["0", "1"],
    delta: {
      s0: { "0": ["s0", "0"], "1": ["s1", "0"] },
      s1: { "0": ["s0", "0"], "1": ["s2", "0"] },
      s2: { "0": ["s0", "0"], "1": ["s2", "1"] },
    },
    meaning: { s0: "input did not end in 1", s1: "input ends in exactly one 1", s2: "input ends in at least two 1s" },
  },
};

/** Rosen 13.2: finite-state machines with output. Feed inputs one at a time and watch the state and the output. */
export function MealyMachine() {
  const [key, setKey] = useState("adder");
  const [input, setInput] = useState<string[]>(["11", "01", "10"]);
  const m = MACHINES[key];
  const path = [m.states[0]];
  const out: string[] = [];
  for (const a of input) {
    const [next, o] = m.delta[path[path.length - 1]][a];
    path.push(next);
    out.push(o);
  }
  const cur = path[path.length - 1];
  return (
    <Viz label="A finite-state machine with output">
      <Controls>
        <Choice
          label="machine"
          options={Object.entries(MACHINES).map(([value, x]) => ({ value, label: x.label }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setInput([]);
          }}
        />
        {m.inputs.map((a) => (
          <button key={a} type="button" className="viz-button" onClick={() => setInput([...input, a])}>
            input {a}
          </button>
        ))}
        <button type="button" className="viz-button" onClick={() => setInput(input.slice(0, -1))}>
          undo
        </button>
        <button type="button" className="viz-button" onClick={() => setInput([])}>
          clear
        </button>
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>state</th>
            {m.inputs.map((a) => (
              <th key={a}>on {a}: next, output</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.states.map((s) => (
            <tr key={s}>
              <td className={s === cur ? "hot" : undefined}>{s}</td>
              {m.inputs.map((a) => (
                <td key={a}>
                  {m.delta[s][a][0]}, {m.delta[s][a][1]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        input: {input.length ? input.join(" ") : "(none)"}
        <br />
        states: {path.join(" → ")}
        <br />
        output: {out.length ? out.join(" ") : "(none)"}
      </p>
      <Readout>
        The machine starts in s0 and is now in {cur}, which means: {m.meaning[cur]}.
        {key === "adder" && input.length
          ? ` Reading the output from right to left gives the sum of the two numbers, apart from a final carry of ${cur === "s1" ? 1 : 0}.`
          : ""}
      </Readout>
    </Viz>
  );
}
