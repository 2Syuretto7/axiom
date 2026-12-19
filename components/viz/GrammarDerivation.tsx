"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Prod = [string, string];
const GRAMMARS: Record<string, { label: string; prods: Prod[] }> = {
  small: { label: "S → aA, S → b, A → aa", prods: [["S", "aA"], ["S", "b"], ["A", "aa"]] },
  ones: { label: "S → 11S, S → 0", prods: [["S", "11S"], ["S", "0"]] },
  balanced: { label: "S → 0S1, S → λ", prods: [["S", "0S1"], ["S", ""]] },
  three: {
    label: "0ⁿ1ⁿ2ⁿ (context-sensitive)",
    prods: [
      ["S", "0SAB"],
      ["S", ""],
      ["BA", "AB"],
      ["0A", "01"],
      ["1A", "11"],
      ["1B", "12"],
      ["2B", "22"],
    ],
  },
};

const show = (s: string) => (s === "" ? "λ" : s);
const isNonterminal = (c: string) => c >= "A" && c <= "Z";

/** Rosen 13.1: derive strings in a phrase-structure grammar by choosing which production to apply, and where. */
export function GrammarDerivation() {
  const [key, setKey] = useState("balanced");
  const [steps, setSteps] = useState<string[]>(["S"]);
  const g = GRAMMARS[key];
  const cur = steps[steps.length - 1];
  const moves: { p: number; at: number; next: string }[] = [];
  g.prods.forEach(([l, r], p) => {
    for (let at = cur.indexOf(l); at >= 0; at = cur.indexOf(l, at + 1)) moves.push({ p, at, next: cur.slice(0, at) + r + cur.slice(at + l.length) });
  });
  const terminal = ![...cur].some(isNonterminal);
  return (
    <Viz label="Derivations in a grammar">
      <Controls>
        <Choice
          label="grammar"
          options={Object.entries(GRAMMARS).map(([value, x]) => ({ value, label: x.label }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setSteps(["S"]);
          }}
        />
        <button type="button" className="viz-button" onClick={() => setSteps(steps.length > 1 ? steps.slice(0, -1) : steps)}>
          undo
        </button>
        <button type="button" className="viz-button" onClick={() => setSteps(["S"])}>
          start again
        </button>
      </Controls>
      <p className="mono-line">{steps.map(show).join(" ⇒ ")}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        {moves.map((m, i) => (
          <button key={i} type="button" className="viz-button" onClick={() => setSteps([...steps, m.next])}>
            {g.prods[m.p][0]} → {show(g.prods[m.p][1])}
            {moves.filter((x) => x.p === m.p).length > 1 ? ` at position ${m.at + 1}` : ""}
          </button>
        ))}
      </div>
      <Readout>
        Productions: {g.prods.map(([l, r]) => `${l} → ${show(r)}`).join(", ")}.{" "}
        {terminal
          ? `The string ${show(cur)} has no nonterminals, so it is a word of the language L(G).`
          : moves.length === 0
            ? "No production applies, but nonterminals remain: this derivation is stuck and produces no word."
            : "Choose a production to apply."}
      </Readout>
    </Viz>
  );
}
