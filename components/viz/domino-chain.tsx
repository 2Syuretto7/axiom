"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Dashes } from "@/components/ui/icons";
import { CHAIN, chainReach } from "@/lib/viz/proof";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const list = (ns: number[]) =>
  ns.length <= 6
    ? ns.length === 1
      ? String(ns[0])
      : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`
    : `${ns.slice(0, 3).join(", ")}, …, ${ns[ns.length - 1]}`;

/**
 * Induction as a row of dominoes from 0 to 20: a base case at b, and a step
 * from each domino to the one s further on. The chain reaches b, b + s,
 * b + 2s and so on, and nothing else; without the base case it reaches
 * nothing at all, however good the step.
 */
export function DominoChain() {
  const [b, setB] = useState(0);
  const [s, setS] = useState(1);
  const [base, setBase] = useState(true);
  const reached = chainReach(b, s, base);
  const all = reached.length === CHAIN.length;
  const step = s === 1 ? "P(k) gives P(k + 1)" : `P(k) gives P(k + ${s})`;
  const status = !base
    ? `The step holds, but P(${b}) is not proved, so nothing starts the chain: no number is reached.`
    : all
      ? `P(0), and ${step} for every k: the chain reaches all 21 numbers, and every whole number beyond.`
      : `P(${b}), and ${step} for every k ≥ ${b}: the chain reaches ${list(reached)}, ${reached.length} of the 21 numbers. Nothing follows about the rest.`;

  return (
    <Figure
      kind="domino-chain"
      title="Induction as a chain"
      description={
        <>
          The whole numbers from 0 to 20 as a row of dominoes. Choose the first domino, the base
          case, and how far each falling domino reaches, the step. A tick marks each number the
          chain reaches and a dash each number it does not. With the base case at 0 and a step of 1
          the chain reaches every number. Turn the base case off and nothing falls, however good the
          step.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First domino" value={b} min={0} max={5} onChange={setB} />
        <Stepper label="Each reaches" value={s} min={1} max={4} onChange={setS} />
      </ControlRow>
      <div className="mt-3">
        <Choice
          label="Base case"
          options={[
            { value: "proved", label: "Proved" },
            { value: "missing", label: "Missing" },
          ]}
          value={base ? "proved" : "missing"}
          onChange={(v) => setBase(v === "proved")}
        />
      </div>
      <ol
        className="mt-4 grid grid-cols-7 gap-1.5"
        aria-label="The numbers 0 to 20"
        data-testid="chain"
        data-reached={reached.length}
      >
        {CHAIN.map((n) => {
          const on = reached.includes(n);
          return (
            <li
              key={n}
              data-n={n}
              data-mark={on ? "reached" : "not"}
              aria-label={`${n}: ${on ? "reached" : "not reached"}`}
              className={cn(
                "flex h-12 flex-col items-center justify-center gap-0.5 border font-mono text-small",
                on ? "border-focus bg-active-fill text-active" : "border-line text-fg-faint",
              )}
            >
              <span>{n}</span>
              <span aria-hidden="true">
                {on ? <Check width={12} height={12} /> : <Dashes width={12} height={12} />}
              </span>
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={!base ? "none" : all ? "all" : "some"}>{status}</VizStatus>
    </Figure>
  );
}
