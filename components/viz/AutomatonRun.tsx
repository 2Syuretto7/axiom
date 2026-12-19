"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Automaton = {
  label: string;
  states: string[];
  start: string;
  accept: string[];
  delta: Record<string, Record<string, string[]>>;
  language: string;
};

const AUTOMATA: Record<string, Automaton> = {
  even: {
    label: "deterministic: even number of 0s",
    states: ["e", "o"],
    start: "e",
    accept: ["e"],
    delta: { e: { "0": ["o"], "1": ["e"] }, o: { "0": ["e"], "1": ["o"] } },
    language: "bit strings with an even number of 0s",
  },
  has101: {
    label: "deterministic: contains 101",
    states: ["q0", "q1", "q2", "q3"],
    start: "q0",
    accept: ["q3"],
    delta: {
      q0: { "0": ["q0"], "1": ["q1"] },
      q1: { "0": ["q2"], "1": ["q1"] },
      q2: { "0": ["q0"], "1": ["q3"] },
      q3: { "0": ["q3"], "1": ["q3"] },
    },
    language: "bit strings containing 101",
  },
  ends01: {
    label: "nondeterministic: ends in 01",
    states: ["q0", "q1", "q2"],
    start: "q0",
    accept: ["q2"],
    delta: {
      q0: { "0": ["q0", "q1"], "1": ["q0"] },
      q1: { "0": [], "1": ["q2"] },
      q2: { "0": [], "1": [] },
    },
    language: "bit strings ending in 01",
  },
  third: {
    label: "nondeterministic: third symbol from the end is 1",
    states: ["q0", "q1", "q2", "q3"],
    start: "q0",
    accept: ["q3"],
    delta: {
      q0: { "0": ["q0"], "1": ["q0", "q1"] },
      q1: { "0": ["q2"], "1": ["q2"] },
      q2: { "0": ["q3"], "1": ["q3"] },
      q3: { "0": [], "1": [] },
    },
    language: "bit strings whose third symbol from the end is 1",
  },
};

/** The set of states an automaton can be in after each prefix of the input (Rosen 13.3). */
export function runAutomaton(a: Automaton, input: string[]): string[][] {
  let cur = [a.start];
  const sets = [cur];
  for (const x of input) {
    const next = new Set<string>();
    for (const s of cur) for (const t of a.delta[s][x]) next.add(t);
    cur = a.states.filter((s) => next.has(s));
    sets.push(cur);
  }
  return sets;
}

const show = (set: string[]) => (set.length ? `{${set.join(", ")}}` : "{ }");

/** Rosen 13.3: deterministic and nondeterministic finite-state automata, run on a string you type with the buttons. */
export function AutomatonRun() {
  const [key, setKey] = useState("third");
  const [input, setInput] = useState<string[]>(["1", "1", "0", "1"]);
  const a = AUTOMATA[key];
  const det = a.states.every((s) => ["0", "1"].every((x) => a.delta[s][x].length === 1));
  const sets = runAutomaton(a, input);
  const cur = sets[sets.length - 1];
  const accepted = cur.some((s) => a.accept.includes(s));
  const word = input.join("") || "the empty string";
  return (
    <Viz label="A finite-state automaton reading a string">
      <Controls>
        <Choice
          label="automaton"
          options={Object.entries(AUTOMATA).map(([value, x]) => ({ value, label: x.label }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setInput([]);
          }}
        />
        {["0", "1"].map((x) => (
          <button key={x} type="button" className="viz-button" onClick={() => setInput([...input, x])}>
            read {x}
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
            <th>on 0</th>
            <th>on 1</th>
          </tr>
        </thead>
        <tbody>
          {a.states.map((s) => (
            <tr key={s}>
              <td className={cur.includes(s) ? "hot" : undefined}>
                {s === a.start ? "start " : ""}
                {s}
                {a.accept.includes(s) ? " (final)" : ""}
              </td>
              {["0", "1"].map((x) => (
                <td key={x}>{det ? a.delta[s][x][0] : show(a.delta[s][x])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        input: {input.length ? input.join(" ") : "(none)"}
        <br />
        {det ? "states: " : "sets of states: "}
        {sets.map((set) => (det ? set[0] : show(set))).join(" → ")}
      </p>
      <Readout>
        {det
          ? `The automaton ends in ${cur[0]}, `
          : `The automaton could be in any state of ${show(cur)}, `}
        {accepted ? (det ? "which is final, so " : "which contains a final state, so ") : det ? "which is not final, so " : "which contains no final state, so "}
        {word} is {accepted ? "accepted" : "rejected"}. This automaton recognizes the {a.language}.
        {det ? "" : " Each set of states it can be in is one state of the equivalent deterministic automaton."}
      </Readout>
    </Viz>
  );
}
