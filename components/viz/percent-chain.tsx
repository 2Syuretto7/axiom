"use client";

import { useState } from "react";
import { compare, type Frac } from "@/lib/viz/fractions";
import { chain, decimalOrFraction, multiplier, percentText, undoing } from "@/lib/viz/rationals";
import { Choice, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const START: Frac = { n: 200, d: 1 };
type Then = "same" | "undo";

/**
 * Two percentage changes in a row, as three bars: the start, after the first
 * change, and after the second. The same percentage back the other way
 * never returns to the start; the change that does is a different
 * percentage, found by dividing by the first multiplier.
 */
export function PercentChain() {
  const [percent, setPercent] = useState(20);
  const [up, setUp] = useState(true);
  const [then, setThen] = useState<Then>("same");
  const p: Frac = { n: percent, d: 1 };
  const back = then === "same" ? p : undoing(p, up);
  const { middle, end, overall } = chain(START, multiplier(p, up), multiplier(back, !up));
  const amounts = [START, middle, end];
  const top = Math.max(...amounts.map((a) => a.n / a.d));
  const returned = compare(end, START) === "equal";
  const word = (rise: boolean) => (rise ? "up" : "down");

  return (
    <Figure
      kind="percent-chain"
      title="Changes in a row"
      description={
        <>
          Three bars: an amount of 200, the amount after a first percentage change, and the amount
          after a second change the other way, either by the same percentage or by the percentage
          that undoes the first. Each bar&apos;s length is its amount, and its amount is written
          beside it.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Percentage"
          options={[10, 20, 25, 50].map((v) => ({ value: v, label: `${v}%` }))}
          value={percent}
          onChange={setPercent}
        />
      </ControlRow>
      <ControlRow>
        <Choice
          label="First"
          options={[
            { value: "up", label: "Rise" },
            { value: "down", label: "Fall" },
          ]}
          value={up ? "up" : "down"}
          onChange={(next) => setUp(next === "up")}
        />
      </ControlRow>
      <ControlRow>
        <Choice
          label="Then"
          options={[
            { value: "same", label: "The same percentage back" },
            { value: "undo", label: "The change that undoes it" },
          ]}
          value={then}
          onChange={setThen}
        />
      </ControlRow>
      <div className="mt-5 space-y-2" data-testid="bars">
        {amounts.map((a, i) => (
          <div key={i} className="flex items-center gap-3" data-amount={decimalOrFraction(a)}>
            <span className="w-20 shrink-0 font-mono text-small text-fg-secondary">
              {["Start", "After 1", "After 2"][i]}
            </span>
            <div className="relative h-6 min-w-0 flex-1" aria-hidden="true">
              <div
                className={i === 2 ? "h-full bg-accent-500" : "h-full bg-active-fill"}
                style={{ width: `${(a.n / a.d / top) * 100}%` }}
              />
            </div>
            <span className="w-14 shrink-0 text-right font-mono text-small text-fg tabular-nums">
              {decimalOrFraction(a)}
            </span>
          </div>
        ))}
      </div>
      <VizStatus verdict={returned ? "back" : "less"}>
        <span className="font-mono">200</span> {word(up)} {percent}% is{" "}
        <span className="font-mono">{decimalOrFraction(middle)}</span>, and{" "}
        <span className="font-mono">{decimalOrFraction(middle)}</span> {word(!up)}{" "}
        {percentText(back)} is <span className="font-mono">{decimalOrFraction(end)}</span>
        {returned ? (
          <>
            : back to the start. Undoing a {percent}% {up ? "rise" : "fall"} takes a{" "}
            {percentText(back)} {up ? "fall" : "rise"}, since the two multipliers must multiply to
            1.
          </>
        ) : (
          <>
            , less than at the start: the two multipliers multiply to{" "}
            <span className="font-mono">{decimalOrFraction(overall)}</span>.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
