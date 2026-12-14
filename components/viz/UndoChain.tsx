"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Step = { label: string; f: (v: number) => number; undo: string; g: (v: number) => number };
type F = { key: string; input: string; output: string; formula: string; inverse: string; steps: Step[]; min: number; max: number; start: number };

const formulas: F[] = [
  {
    key: "temp",
    input: "C",
    output: "F",
    formula: "F = 9C/5 + 32",
    inverse: "C = 5(F − 32)/9",
    min: -40,
    max: 100,
    start: 25,
    steps: [
      { label: "× 9", f: (v) => v * 9, undo: "÷ 9", g: (v) => v / 9 },
      { label: "÷ 5", f: (v) => v / 5, undo: "× 5", g: (v) => v * 5 },
      { label: "+ 32", f: (v) => v + 32, undo: "− 32", g: (v) => v - 32 },
    ],
  },
  {
    key: "line",
    input: "x",
    output: "y",
    formula: "y = 3(x − 4)² + 1",
    inverse: "x = 4 + √((y − 1)/3)  (for x ≥ 4)",
    min: 4,
    max: 10,
    start: 6,
    steps: [
      { label: "− 4", f: (v) => v - 4, undo: "+ 4", g: (v) => v + 4 },
      { label: "square", f: (v) => v * v, undo: "√ (taking x ≥ 4)", g: (v) => Math.sqrt(v) },
      { label: "× 3", f: (v) => v * 3, undo: "÷ 3", g: (v) => v / 3 },
      { label: "+ 1", f: (v) => v + 1, undo: "− 1", g: (v) => v - 1 },
    ],
  },
];

export function UndoChain({ formula: k0 = "temp" }: Record<string, string>) {
  const [key, setKey] = useState(k0);
  const F = formulas.find((f) => f.key === key)!;
  const [v, setV] = useState(F.start);
  const val = Math.min(F.max, Math.max(F.min, v));
  const forward = [val];
  for (const s of F.steps) forward.push(s.f(forward[forward.length - 1]));
  const out = forward[forward.length - 1];
  const back = [out];
  for (const s of [...F.steps].reverse()) back.push(s.g(back[back.length - 1]));

  return (
    <Viz>
      <Controls>
        <Choice label="Formula" value={key} onChange={(k) => { setKey(k); setV(formulas.find((f) => f.key === k)!.start); }} options={formulas.map((f) => ({ value: f.key, label: f.formula }))} />
      </Controls>
      <Controls>
        <Stepper label={F.input} value={val} min={F.min} max={F.max} onChange={setV} format={fmt} />
      </Controls>
      <div className="chain">
        <span className="chain-value">{F.input} = {fmt(forward[0])}</span>
        {F.steps.map((s, i) => (
          <span key={s.label} className="chain-link">
            <span className="chain-op">{s.label}</span>
            <span className="chain-value">{fmt(forward[i + 1])}</span>
          </span>
        ))}
        <span className="chain-value hot">= {F.output}</span>
      </div>
      <div className="chain">
        <span className="chain-value">{F.output} = {fmt(back[0])}</span>
        {[...F.steps].reverse().map((s, i) => (
          <span key={s.undo} className="chain-link">
            <span className="chain-op hot">{s.undo}</span>
            <span className="chain-value">{fmt(back[i + 1])}</span>
          </span>
        ))}
        <span className="chain-value hot">= {F.input}</span>
      </div>
      <p className="mono-line">{F.inverse}</p>
      <Readout>
        Top row: the formula builds {F.output} from {F.input} one operation at a time. Bottom row: each operation is undone by its opposite, last one first, and {F.input} = {fmt(back[back.length - 1])} comes back out.
      </Readout>
    </Viz>
  );
}
