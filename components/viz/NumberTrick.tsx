"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const steps = [
  { say: "Think of a number", expr: "x", f: (x: number) => x },
  { say: "Double it", expr: "2x", f: (x: number) => 2 * x },
  { say: "Add 10", expr: "2x + 10", f: (x: number) => 2 * x + 10 },
  { say: "Halve it", expr: "x + 5", f: (x: number) => x + 5 },
  { say: "Take away the number you first thought of", expr: "5", f: () => 5 },
];

export function NumberTrick({ start = "7" }: Record<string, string>) {
  const [x, setX] = useState(Number(start));
  const [shown, setShown] = useState(1);
  const [algebra, setAlgebra] = useState(false);

  return (
    <Viz>
      <Controls>
        <Stepper label="Your number" value={x} min={-20} max={100} onChange={setX} />
        <button type="button" className="choice-option viz-button" onClick={() => setShown((s) => Math.min(steps.length, s + 1))} disabled={shown === steps.length}>
          Next step
        </button>
        <button type="button" className="choice-option viz-button" onClick={() => setShown(1)}>
          Start again
        </button>
        <button type="button" className="choice-option viz-button" aria-pressed={algebra} onClick={() => setAlgebra((a) => !a)}>
          {algebra ? "Hide the algebra" : "Show the algebra"}
        </button>
      </Controls>
      <table className="viz-table">
        <tbody>
          {steps.slice(0, shown).map((s, i) => (
            <tr key={s.say} className={i === shown - 1 ? "now" : undefined}>
              <td>{s.say}</td>
              <td className="num">{fmt(s.f(x))}</td>
              {algebra ? <td className="num hot">{s.expr}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {shown < steps.length
          ? `Your number is now ${fmt(steps[shown - 1].f(x))}. Press Next step.`
          : algebra
            ? "The letter x stands for any number at all, and the x cancels at the last step. That is why the answer is 5 every time."
            : "The answer is 5. Change your number and run it again. Can you find a number that does not give 5?"}
      </Readout>
    </Viz>
  );
}
