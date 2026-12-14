"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { PROBLEM_SETS } from "./proofs";

/** Plan a proof by choosing strategies, and watch the givens, the goal and the written proof change. */
export function GivensGoal({ set = "conditionals" }: { set?: string }) {
  const problems = PROBLEM_SETS[set] ?? PROBLEM_SETS.conditionals;
  const [pick, setPick] = useState(0);
  const p = problems[pick];
  const [path, setPath] = useState<string[]>([p.start]);
  const step = p.steps[path[path.length - 1]];
  const choose = (i: number) => {
    setPick(i);
    setPath([problems[i].start]);
  };
  return (
    <Viz>
      {problems.length > 1 ? (
        <Controls>
          <Choice
            label="Theorem"
            value={String(pick)}
            onChange={(v) => choose(Number(v))}
            options={problems.map((q, i) => ({ value: String(i), label: q.name }))}
          />
        </Controls>
      ) : null}
      <p className="gg-theorem">
        <span className="gg-label">Theorem.</span> {p.theorem}
      </p>
      <div className="gg-table" role="table" aria-label="Givens and goal">
        <div role="row" className="gg-head">
          <span role="columnheader">Givens</span>
          <span role="columnheader">Goal</span>
        </div>
        <div role="row" className="gg-body">
          <ul role="cell" className="gg-givens">
            {step.givens.length ? step.givens.map((g) => <li key={g}>{g}</li>) : <li className="faint">none</li>}
          </ul>
          <p role="cell" className={`gg-goal${step.done ? " gg-done" : ""}`}>
            {step.goal}
            {step.done ? " (reached)" : ""}
          </p>
        </div>
      </div>
      <div className="gg-proof" aria-label="The proof so far">
        <p className="gg-label">{step.done ? "Proof" : "Proof so far"}</p>
        {step.proof.map((line, i) => {
          const indent = line.length - line.trimStart().length;
          const text = line.trim();
          const gap = text.startsWith("[");
          return (
            <p key={i} className={gap ? "gg-gap" : undefined} style={{ paddingLeft: `${indent * 0.75}em` }}>
              {text}
            </p>
          );
        })}
      </div>
      <Controls>
        {(step.options ?? []).map((o) => (
          <button key={o.label} type="button" className="choice-option viz-button" onClick={() => setPath([...path, o.to])}>
            {o.label}
          </button>
        ))}
        <button type="button" className="choice-option viz-button" disabled={path.length < 2} onClick={() => setPath(path.slice(0, -1))}>
          Back
        </button>
      </Controls>
      <Readout>{step.note ?? "Choose a strategy."}</Readout>
    </Viz>
  );
}
