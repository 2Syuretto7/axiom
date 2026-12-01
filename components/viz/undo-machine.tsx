"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { TRIES, undo } from "@/lib/viz/division";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * Division as undoing multiplication. To find a ÷ b, try every whole number
 * q and keep those with q × b = a. For b other than 0, one q works or none
 * does; for b = 0, none works, or every one does.
 */
export function UndoMachine() {
  const [a, setA] = useState(12);
  const [b, setB] = useState(3);
  const result = undo(a, b);

  return (
    <Figure
      kind="undo-machine"
      title="Undo machine"
      description={
        <>
          Division undoes multiplication: a ÷ b is the number q with q × b = a. The machine tries
          every whole number q from 0 to {TRIES - 1}, works out q × b, and marks each q that gives
          a. When b is not 0, exactly one q works, or none does and there is a remainder. When b is
          0, every q × 0 is 0: so if a is not 0 no q works, and if a is 0 every q works. Either way
          there is no single answer, which is why division by 0 is undefined.
        </>
      }
    >
      <ControlRow>
        <Stepper label="a" value={a} min={0} max={12} onChange={setA} />
        <Stepper label="b" value={b} min={0} max={6} onChange={setB} />
      </ControlRow>
      <ul className="mt-5 grid grid-cols-3 gap-1.5 sm:grid-cols-5" aria-label="Tries">
        {Array.from({ length: TRIES }, (_, q) => {
          const works = q * b === a;
          return (
            <li
              key={q}
              data-q={q}
              data-works={works}
              className={cn(
                "border px-2 py-1.5 font-mono text-small",
                works ? "border-success bg-success-fill text-fg" : "border-line text-fg-faint",
              )}
            >
              {q} × {b} = {q * b}
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={result.kind}>
        {result.kind === "one" ? (
          <>
            Only q = {result.q} gives {a}, so{" "}
            <span className="whitespace-nowrap font-mono">
              {a} ÷ {b} = {result.q}
            </span>
            .
          </>
        ) : result.kind === "every" ? (
          <>
            Every q gives 0, because anything times 0 is 0. There are too many answers and nothing
            to choose between them, so 0 ÷ 0 is undefined.
          </>
        ) : result.reason === "zero" ? (
          <>
            No q gives {a}: anything times 0 is 0. There is no answer, so {a} ÷ 0 is undefined.
          </>
        ) : (
          <>
            No whole number q gives {a}. Division with remainder says {a} ÷ {b} is{" "}
            {Math.floor(a / b)} remainder {a % b}.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
