"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { Digraph, N, RelGrid, type M } from "./RelProps";

const START: M = N.map((x) => N.map((y) => [[1, 2], [1, 3], [2, 1], [2, 2], [3, 4]].some(([a, b]) => a === x && b === y)));

const or = (a: M, b: M): M => a.map((r, i) => r.map((v, j) => v || b[i][j]));
const refl = (m: M): M => m.map((r, i) => r.map((v, j) => v || i === j));
const symm = (m: M): M => m.map((r, i) => r.map((v, j) => v || m[j][i]));
const square = (m: M): M => m.map((_, i) => m.map((__, j) => m.some((___, k) => m[i][k] && m[k][j])));
const oneRound = (m: M): M => or(m, square(m));
const same = (a: M, b: M) => a.every((r, i) => r.every((v, j) => v === b[i][j]));
const trans = (m: M): M => {
  let t = m;
  for (;;) {
    const u = oneRound(t);
    if (same(u, t)) return t;
    t = u;
  }
};

const MODES = ["reflexive", "symmetric", "transitive", "symmetric, then transitive", "transitive, then symmetric"] as const;
type Mode = (typeof MODES)[number];

/** Closures of a relation on {1, 2, 3, 4}: the pairs that must be added, drawn dashed. Transitive closure one round at a time. */
export function Closure() {
  const [m, setM] = useState<M>(START);
  const [mode, setMode] = useState<Mode>("transitive");
  const [rounds, setRounds] = useState(0);
  const edit = (i: number, j: number) => {
    setM(m.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))));
    setRounds(0);
  };

  let c: M;
  let stepped = false;
  let finished = true;
  if (mode === "reflexive") c = refl(m);
  else if (mode === "symmetric") c = symm(m);
  else if (mode === "transitive") {
    stepped = true;
    c = m;
    for (let k = 0; k < rounds; k++) c = oneRound(c);
    finished = same(oneRound(c), c);
  } else if (mode === "symmetric, then transitive") c = trans(symm(m));
  else c = symm(trans(m));

  const newPairs: string[] = [];
  N.forEach((x, i) => N.forEach((y, j) => c[i][j] && !m[i][j] && newPairs.push(`(${x}, ${y})`)));
  const count = c.flat().filter(Boolean).length;

  return (
    <Viz>
      <div className="choice" role="group" aria-label="Closure">
        {MODES.map((md) => (
          <button
            key={md}
            type="button"
            className="choice-option"
            aria-pressed={md === mode}
            onClick={() => {
              setMode(md);
              setRounds(0);
            }}
          >
            {md}
          </button>
        ))}
      </div>
      <div className="cmp-grids">
        <RelGrid m={m} onToggle={edit} />
        <Digraph m={m} added={c} />
      </div>
      {stepped && (
        <div className="viz-controls">
          <button type="button" className="choice-option viz-button" disabled={finished} onClick={() => setRounds(rounds + 1)}>
            Add forced pairs
          </button>
          <button type="button" className="choice-option viz-button" disabled={rounds === 0} onClick={() => setRounds(0)}>
            Start again
          </button>
        </div>
      )}
      <p className="viz-hint">
        The table is R; solid arrows are R, dashed arrows are pairs the closure adds.
        {stepped && ` Each round adds (x, z) whenever x → y → z is a two-step path. Rounds so far: ${rounds}.`}
      </p>
      <Readout>
        {newPairs.length ? `Added: ${newPairs.join(", ")}. ` : "Nothing needs adding: R already has the property. "}
        {stepped
          ? finished
            ? `No two-step path lacks a shortcut, so this is the transitive closure, with ${count} pairs.`
            : "Some two-step path still lacks a shortcut, so the relation is not yet transitive."
          : `Result (${mode}): ${count} pairs.`}
      </Readout>
    </Viz>
  );
}
