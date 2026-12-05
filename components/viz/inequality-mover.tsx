"use client";

import { useState } from "react";
import { both, signed, type BothSides } from "@/lib/viz/order";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const PAIRS: Record<string, [number, number]> = {
  first: [2, 5],
  second: [-4, 1],
  third: [-6, -3],
};

/** The line runs from -REACH to REACH, enough for every pair times every number offered. */
const REACH = 25;
const along = (x: number) => ((x + REACH) / (2 * REACH)) * 100;

const WORDS = {
  kept: "The order is kept",
  reversed: "The order is reversed",
  lost: "The order is lost",
} as const;

/**
 * Doing the same to both sides of an inequality: adding any number slides
 * both points the same way, multiplying by a positive number stretches the
 * line, multiplying by a negative number turns it round, and multiplying by
 * 0 sends both to 0.
 */
export function InequalityMover() {
  const [pair, setPair] = useState("first");
  const [how, setHow] = useState<BothSides>("multiply");
  const [k, setK] = useState(-3);
  const [a, b] = PAIRS[pair];
  const { x, y, after, verdict } = both(a, b, how, k);
  const done = how === "add" ? `Add ${signed(k)} to both` : `Multiply both by ${signed(k)}`;
  const why =
    verdict === "lost"
      ? "both sides are now 0, which is why an inequality is never multiplied by 0."
      : verdict === "reversed"
        ? "multiplying by a negative number turns the line round, so the point on the left ends up on the right."
        : how === "add"
          ? "adding the same number slides both points the same way."
          : "multiplying by a positive number stretches the line away from 0 without turning it.";

  return (
    <Figure
      kind="inequality-mover"
      title="Both sides at once"
      description={
        <>
          A number line from &minus;25 to 25 with two points, a and b, where a &lt; b to start with.
          You choose to add a number to both or to multiply both by it, and the points move. Adding
          and multiplying by a positive number keep a to the left of b; multiplying by a negative
          number puts a on the right; multiplying by 0 puts both at 0.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Start from"
          options={Object.entries(PAIRS).map(([key, [p, q]]) => ({
            value: key,
            label: `${signed(p)} < ${signed(q)}`,
          }))}
          value={pair}
          onChange={setPair}
        />
      </ControlRow>
      <ControlRow>
        <Choice
          label="To both sides"
          options={[
            { value: "add" as const, label: "Add" },
            { value: "multiply" as const, label: "Multiply by" },
          ]}
          value={how}
          onChange={setHow}
        />
        <Stepper label="Number" value={k} min={-4} max={4} onChange={setK} />
      </ControlRow>
      <div className="mt-8" aria-hidden="true" data-testid="line">
        <div className="relative h-10 border-b border-fg-secondary">
          {[-20, -10, 0, 10, 20].map((t) => (
            <span
              key={t}
              className="absolute bottom-0 h-2 w-px bg-fg-secondary"
              style={{ left: `${along(t)}%` }}
            />
          ))}
          {(
            [
              ["a", x],
              ["b", y],
            ] as const
          ).map(([name, v]) => (
            <span
              key={name}
              data-mark={name}
              data-value={v}
              className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${along(v)}%` }}
            >
              <span className="font-mono text-small text-fg">
                {x === y ? (name === "a" ? "a, b" : "") : name}
              </span>
              <span className="h-5 w-0.5 bg-accent-500" />
            </span>
          ))}
        </div>
        <div className="relative mt-1 h-5 font-mono text-small text-fg-secondary">
          {[-20, -10, 0, 10, 20].map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${along(t)}%` }}>
              {signed(t)}
            </span>
          ))}
        </div>
      </div>
      <VizStatus verdict={verdict}>
        <span className="whitespace-nowrap font-mono">
          {signed(a)} &lt; {signed(b)}
        </span>
        . {done}:{" "}
        <span className="whitespace-nowrap font-mono">
          {signed(x)} {after} {signed(y)}
        </span>
        . {WORDS[verdict]}: {why}
      </VizStatus>
    </Figure>
  );
}
