"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { longDivision } from "@/lib/viz/rationals";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * Long division of a fraction, a row per step: the remainder brought down,
 * the digit it gives, and the remainder left. The division ends when a
 * remainder is 0, and otherwise when a remainder comes back, which it must
 * within as many steps as the denominator; from there the digits repeat.
 */
export function LongDivision() {
  const [n, setN] = useState(1);
  const [d, setD] = useState(7);
  const { whole, steps, repeatsFrom, period } = longDivision(n, d);
  const digits = steps.map((s) => s.digit).join("");
  const fixed = repeatsFrom === null ? digits : digits.slice(0, repeatsFrom);
  const block = repeatsFrom === null ? "" : digits.slice(repeatsFrom);
  const verdict = steps.length === 0 ? "whole" : repeatsFrom === null ? "stops" : "repeats";
  const back = steps.at(-1)?.remainder;

  return (
    <Figure
      kind="long-division"
      title="Long division"
      description={
        <>
          The decimal of a fraction, worked out by long division, one row for each digit after the
          point: ten times the last remainder, the digit that gives, and the remainder left. The
          division stops when a remainder is 0, or when a remainder comes back, and then the digits
          from there on repeat. The decimal is written above the rows, with the repeating digits
          marked by a bar.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Numerator" value={n} min={1} max={12} onChange={setN} />
        <Stepper label="Denominator" value={d} min={2} max={13} onChange={setD} />
      </ControlRow>
      <p className="mt-5 font-mono text-h4 text-fg tabular-nums" data-testid="decimal">
        {n}/{d} = {whole}
        {steps.length > 0 ? "." : ""}
        {fixed}
        {block ? (
          <span className="overline" data-testid="block">
            {block}
          </span>
        ) : null}
      </p>
      {steps.length > 0 ? (
        <table className="mt-4 w-full border-collapse text-left font-mono text-small tabular-nums">
          <thead>
            <tr className="text-fg-secondary">
              <th scope="col" className="border-b border-line py-1 pr-3 font-normal">
                Step
              </th>
              <th scope="col" className="border-b border-line py-1 pr-3 font-normal">
                Divide
              </th>
              <th scope="col" className="border-b border-line py-1 pr-3 font-normal">
                Digit
              </th>
              <th scope="col" className="border-b border-line py-1 font-normal">
                Remainder
              </th>
            </tr>
          </thead>
          <tbody data-testid="steps" data-steps={steps.length}>
            {steps.map((s, i) => {
              const comesBack = repeatsFrom !== null && i === steps.length - 1;
              const firstSeen = repeatsFrom !== null && i === repeatsFrom - 1;
              return (
                <tr
                  key={i}
                  className={cn(
                    "border-b border-line",
                    i >= (repeatsFrom ?? steps.length) ? "text-fg" : "text-fg-secondary",
                  )}
                >
                  <td className="py-1 pr-3">{i + 1}</td>
                  <td className="py-1 pr-3">
                    {s.carried} ÷ {d}
                  </td>
                  <td className="py-1 pr-3">{s.digit}</td>
                  <td className="py-1" data-repeat={comesBack ? "" : undefined}>
                    {s.remainder}
                    {comesBack ? " (seen before)" : firstSeen ? " (first seen)" : ""}
                    {s.remainder === 0 ? " (done)" : ""}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : null}
      <VizStatus verdict={verdict}>
        {verdict === "whole" ? (
          <>
            <span className="font-mono">
              {n}/{d} = {whole}
            </span>
            , a whole number: nothing is left to divide.
          </>
        ) : verdict === "stops" ? (
          <>
            <span className="font-mono">
              {n}/{d} = {whole}.{digits}
            </span>
            : the remainder reached 0 after {steps.length} {steps.length === 1 ? "step" : "steps"},
            so the decimal stops.
          </>
        ) : (
          <>
            <span className="font-mono">
              {n}/{d} = {whole}.{fixed}
              {block}
              {block}…
            </span>
            : the remainder {back} came back after {steps.length}{" "}
            {steps.length === 1 ? "step" : "steps"}, so the block{" "}
            <span className="font-mono">{block}</span> of {period}{" "}
            {period === 1 ? "digit" : "digits"} repeats for ever.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
