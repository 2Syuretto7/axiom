"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type K = "good" | "bad" | "half";

const cases: Record<K, { left: string; right: string; f: (x: number) => number; g: (x: number) => number; why: string }> = {
  good: {
    left: "(x² − 1)/(x − 1)",
    right: "x + 1",
    f: (x) => (x * x - 1) / (x - 1),
    g: (x) => x + 1,
    why: "x² − 1 = (x − 1)(x + 1), so the factor x − 1 cancels.",
  },
  bad: {
    left: "(x + 6)/(x + 3)",
    right: "6/3 = 2",
    f: (x) => (x + 6) / (x + 3),
    g: () => 2,
    why: "x is a term, not a factor, of top and bottom, so it cannot be cancelled.",
  },
  half: {
    left: "(2x + 4)/2",
    right: "x + 4",
    f: (x) => (2 * x + 4) / 2,
    g: (x) => x + 4,
    why: "The 2 divides the whole of the top, so both terms must be halved: the truth is x + 2.",
  },
};

export function CancelCheck({ x: x0 = "3", case: k0 = "good" }: Record<string, string>) {
  const [x, setX] = useState(Number(x0));
  const [k, setK] = useState<K>(k0 as K);
  const c = cases[k];
  const fv = c.f(x);
  const gv = c.g(x);
  const undefinedLeft = !Number.isFinite(fv);
  const agree = !undefinedLeft && Math.abs(fv - gv) < 1e-9;

  return (
    <Viz>
      <Controls>
        <Choice<K>
          label="Cancellation"
          value={k}
          onChange={setK}
          options={[
            { value: "good", label: "A factor" },
            { value: "bad", label: "A term" },
            { value: "half", label: "Half a top" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="x" value={x} min={-6} max={6} onChange={setX} format={fmt} />
      </Controls>
      <table className="viz-table">
        <tbody>
          <tr>
            <td>{c.left}</td>
            <td className="num">{undefinedLeft ? "undefined" : fmt(fv)}</td>
          </tr>
          <tr>
            <td>{c.right}</td>
            <td className={`num ${agree || undefinedLeft ? "" : "bad"}`}>{fmt(gv)}</td>
          </tr>
        </tbody>
      </table>
      <Readout>
        {undefinedLeft
          ? `At x = ${fmt(x)} the left side divides by zero, so it has no value, while the right side is ${fmt(gv)}. The two expressions agree everywhere except here.`
          : agree && k !== "good"
            ? `Both are ${fmt(fv)} at x = ${fmt(x)}, but only by luck. Try another value of x.`
            : agree
              ? `Both are ${fmt(fv)}. ${c.why}`
            : `They differ: ${fmt(fv)} against ${fmt(gv)}. One value of x is enough to show the "cancelling" was wrong. ${c.why}`}
      </Readout>
    </Viz>
  );
}
