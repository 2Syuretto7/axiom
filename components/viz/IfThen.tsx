"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Pair = "forward" | "converse";
const PAIRS: Record<Pair, { p: string; q: string; P: (x: number) => boolean; Q: (x: number) => boolean }> = {
  forward: { p: "x > 2", q: "x² > 4", P: (x) => x > 2, Q: (x) => x * x > 4 },
  converse: { p: "x² > 4", q: "x > 2", P: (x) => x * x > 4, Q: (x) => x > 2 },
};
const ROWS: [boolean, boolean][] = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
];
const tf = (b: boolean) => (b ? "T" : "F");

/** Which row of the truth table for P → Q does each x land in? A true "if, then" never lands in row 3. */
export function IfThen() {
  const [pair, setPair] = useState<Pair>("forward");
  const [x, setX] = useState(1);
  const [seen, setSeen] = useState<Record<Pair, number[]>>({ forward: [1], converse: [] });
  const s = PAIRS[pair];
  const row = ROWS.findIndex(([a, b]) => a === s.P(x) && b === s.Q(x));
  const hit = (n: number) => seen[pair].some((v) => ROWS.findIndex(([a, b]) => a === s.P(v) && b === s.Q(v)) === n);
  const go = (v: number) => {
    setX(v);
    setSeen({ ...seen, [pair]: [...new Set([...seen[pair], v])] });
  };
  const rowText = ["P false, Q false", "P false, Q true", "P true, Q false", "P true, Q true"][row];
  return (
    <Viz>
      <Controls>
        <Choice<Pair>
          label="Statement"
          value={pair}
          onChange={(p) => {
            setPair(p);
            setSeen({ ...seen, [p]: [...new Set([...seen[p], x])] });
          }}
          options={[
            { value: "forward", label: "if x > 2 then x² > 4" },
            { value: "converse", label: "if x² > 4 then x > 2" },
          ]}
        />
        <Stepper label="x" value={x} min={-6} max={6} onChange={go} />
      </Controls>
      <table className="viz-table tt">
        <thead>
          <tr>
            <th scope="col">P: {s.p}</th>
            <th scope="col">Q: {s.q}</th>
            <th scope="col">P → Q</th>
            <th scope="col">x tried here</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([a, b], n) => (
            <tr key={n} className={n === row ? "now" : undefined}>
              <td className="num">{tf(a)}</td>
              <td className="num">{tf(b)}</td>
              <td className={`num${a && !b ? " tt-f" : ""}`}>{tf(!a || b)}</td>
              <td className="num">
                {seen[pair]
                  .filter((v) => ROWS.findIndex(([c, d]) => c === s.P(v) && d === s.Q(v)) === n)
                  .sort((u, v) => u - v)
                  .join(", ") || "–"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`x = ${x}: ${s.p.replaceAll("x", `(${x})`)} is ${s.P(x) ? "true" : "false"} and ${s.q.replaceAll("x", `(${x})`)} is ${s.Q(x) ? "true" : "false"}, so we are in the row "${rowText}". `}
        {pair === "forward"
          ? hit(2)
            ? ""
            : "No x reaches row 3, and that is exactly what it means for this conditional to be true for every x."
          : hit(2)
            ? "Row 3 has been reached: this x is a counterexample, so the converse is not true for every x."
            : "Can you find an x that lands in row 3?"}
      </Readout>
    </Viz>
  );
}
