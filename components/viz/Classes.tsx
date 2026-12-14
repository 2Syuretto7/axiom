"use client";

import { useState } from "react";
import { Readout, Stepper, Viz } from "./parts";

const A = Array.from({ length: 12 }, (_, i) => i + 1);
const ndiv = (n: number) => A.filter((d) => n % d === 0).length;

type Mode = "mod" | "divisors" | "build";

/** label[x] names the class of x; two elements are related iff their labels agree. */
const labelsFor = (mode: Mode, m: number, built: number[]) =>
  mode === "mod" ? A.map((x) => x % m) : mode === "divisors" ? A.map(ndiv) : built;

/** An equivalence relation on {1, ..., 12}, shown both as a partition into classes and as its table of pairs. */
export function Classes() {
  const [mode, setMode] = useState<Mode>("mod");
  const [m, setM] = useState(3);
  const [built, setBuilt] = useState<number[]>(A.map((x) => x));
  const [held, setHeld] = useState<number | null>(null);

  const lab = labelsFor(mode, m, built);
  const keys = [...new Set(lab)];
  const classes = keys.map((k) => A.filter((x) => lab[x - 1] === k));
  const size = classes.reduce((s, c) => s + c.length * c.length, 0);
  const shade = (x: number) => keys.indexOf(lab[x - 1]) % 6;

  const tap = (x: number) => {
    if (mode !== "build") return;
    if (held === null) return setHeld(x);
    const a = built[held - 1];
    const b = built[x - 1];
    setBuilt(built.map((v) => (v === b ? a : v)));
    setHeld(null);
  };

  return (
    <Viz>
      <div className="choice" role="group" aria-label="Relation">
        {(
          [
            ["mod", "same remainder mod m"],
            ["divisors", "same number of divisors"],
            ["build", "build your own"],
          ] as [Mode, string][]
        ).map(([k, name]) => (
          <button
            key={k}
            type="button"
            className="choice-option"
            aria-pressed={k === mode}
            onClick={() => {
              setMode(k);
              setHeld(null);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {mode === "mod" && (
        <div className="viz-controls">
          <Stepper label="m" value={m} min={1} max={6} onChange={setM} />
        </div>
      )}
      {mode === "build" && (
        <div className="viz-controls">
          <button
            type="button"
            className="choice-option viz-button"
            onClick={() => {
              setBuilt(A.map((x) => x));
              setHeld(null);
            }}
          >
            Split into singletons
          </button>
        </div>
      )}
      <div className="eq-classes">
        {classes.map((c) => (
          <div key={c.join()} className={`eq-class eq-s${shade(c[0])}`}>
            {c.map((x) => (
              <button key={x} type="button" className="eq-el" aria-pressed={held === x} disabled={mode !== "build"} onClick={() => tap(x)}>
                {x}
              </button>
            ))}
          </div>
        ))}
      </div>
      {mode === "build" && <p className="viz-hint">{held === null ? "Tap an element, then another, to put their classes together." : `Now tap an element to join with the class of ${held}.`}</p>}
      <table className="eq-grid" aria-label="Pairs in the relation">
        <tbody>
          {A.map((x) => (
            <tr key={x}>
              <th scope="row">{x}</th>
              {A.map((y) => (
                <td key={y} className={lab[x - 1] === lab[y - 1] ? `eq-on eq-s${shade(x)}` : undefined} />
              ))}
            </tr>
          ))}
          <tr>
            <th />
            {A.map((y) => (
              <th key={y} scope="col">
                {y}
              </th>
            ))}
          </tr>
        </tbody>
      </table>
      <Readout>
        {classes.length} {classes.length === 1 ? "class" : "classes"}. The relation is the union of the squares X × X, one for each class X, so it has {classes.map((c) => `${c.length}²`).join(" + ")} = {size} of the 144 pairs. Reorder the elements class by class and the squares would sit along the diagonal.
      </Readout>
    </Viz>
  );
}
