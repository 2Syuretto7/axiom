"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const TOP = 6;

const sup = (n: number) =>
  String(n)
    .split("")
    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
    .join("");

const copies = (base: number, n: number) =>
  n === 0 ? "no copies" : Array.from({ length: n }, () => base).join(" × ");

/**
 * The ladder of powers of one base. Each rung up multiplies by the base and
 * each rung down divides by it. Going down from the first power to the
 * zeroth divides the base by itself, which is why the zeroth power is 1.
 */
export function PowerLadder() {
  const [base, setBase] = useState(2);
  const [n, setN] = useState(3);
  const value = (k: number) => base ** k;

  return (
    <Figure
      kind="power-ladder"
      title="Power ladder"
      description={
        <>
          A ladder with rungs for the powers of a base, from the power 0 at the bottom to the power{" "}
          {TOP} at the top. The current rung is highlighted and shows the power as copies of the
          base multiplied together. Going up a rung multiplies by the base; going down divides by
          it. From the power 1, which is the base itself, one step down divides the base by itself
          and gives 1: that is the power 0.
        </>
      }
    >
      <Choice
        label="Base"
        value={base}
        options={[2, 3, 10].map((b) => ({ value: b, label: String(b) }))}
        onChange={setBase}
      />
      <ol className="mt-5 flex flex-col-reverse gap-1" aria-label="Rungs" data-testid="ladder">
        {Array.from({ length: TOP + 1 }, (_, k) => (
          <li
            key={k}
            data-rung={k}
            aria-current={k === n ? "true" : undefined}
            className={cn(
              "flex items-baseline justify-between gap-3 border px-2.5 py-1.5 font-mono text-small",
              k === n ? "border-focus bg-active-fill text-fg" : "border-line text-fg-secondary",
            )}
          >
            <span>
              {base}
              {sup(k)}
            </span>
            <span>{value(k).toLocaleString("en-IN")}</span>
          </li>
        ))}
      </ol>
      <VizStatus verdict={`rung-${n}`}>
        {n === 0 ? (
          <>
            {base}
            {sup(0)} = 1. One rung down from {base}
            {sup(1)} = {base}, dividing by {base}: {base} ÷ {base} = 1.
          </>
        ) : (
          <>
            {base}
            {sup(n)} = {copies(base, n)} = {value(n).toLocaleString("en-IN")}.
          </>
        )}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => setN((k) => k + 1)} disabled={n === TOP}>
          Up: × {base}
        </Control>
        <Control onClick={() => setN((k) => k - 1)} disabled={n === 0}>
          Down: ÷ {base}
        </Control>
      </ControlRow>
    </Figure>
  );
}
