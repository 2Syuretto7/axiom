"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross, Minus } from "@/components/ui/icons";
import {
  CASES,
  PRINCIPLES,
  balance,
  clashes,
  fits,
  principle,
  type PrincipleKey,
} from "@/lib/viz/method";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const WORDS = ["no", "one", "two", "three", "four"];
const count = (n: number, one: string) => `${WORDS[n] ?? n} ${one}${n === 1 ? "" : "s"}`;

/**
 * Reflective equilibrium on a small scale: pick a principle about promises,
 * keep or give up judgements about four cases, and see where they clash.
 * Equilibrium comes from a better principle, or cheaply, by giving
 * judgements up.
 */
export function EquilibriumBoard() {
  const [key, setKey] = useState<PrincipleKey>("always");
  const [kept, setKept] = useState<boolean[]>(() => CASES.map(() => true));
  const p = principle(key);
  const clashing = clashes(p, CASES, kept);
  const state = balance(p, CASES, kept);
  const givenUp = kept.filter((k) => !k).length;
  const wouldFit = CASES.every((c, i) => kept[i] || fits(p, c));

  return (
    <Figure
      kind="equilibrium-board"
      title="Equilibrium board"
      description={
        <>
          A principle about keeping promises, chosen from three, and four cases of breaking a
          promise, each with a judgement about whether breaking it was right. Each judgement can be
          kept or given up. Each kept judgement is marked as fitting the principle or clashing with
          it. Equilibrium is reached when nothing clashes and no judgement has been given up.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Principle"
          options={PRINCIPLES.map((q) => ({ value: q.key, label: q.label }))}
          value={key}
          onChange={setKey}
        />
      </ControlRow>
      <p className="mt-3 text-body text-fg" data-testid="principle">
        {p.text}
      </p>
      <ol className="mt-4 space-y-4" data-testid="cases">
        {CASES.map((c, i) => {
          const mark = !kept[i] ? "given-up" : fits(p, c) ? "fits" : "clashes";
          return (
            <li key={i} className="border-t border-line pt-3" data-case={i} data-mark={mark}>
              <p className="text-body text-fg">{c.text}</p>
              <p className="mt-1 text-small text-fg-secondary">
                Judgement: breaking it is {c.right ? "right" : "wrong"}.
              </p>
              <div
                role="group"
                aria-label={`Judgement ${i + 1}`}
                className="mt-2 flex flex-wrap items-center gap-2"
              >
                {(["Keep", "Give up"] as const).map((label) => {
                  const on = (label === "Keep") === kept[i];
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setKept((ks) => ks.map((k, j) => (j === i ? label === "Keep" : k)))
                      }
                      className={cn(
                        "inline-flex h-10 items-center rounded-control border px-3 text-small",
                        on
                          ? "border-focus bg-active-fill text-active"
                          : "border-line bg-canvas text-fg-secondary hover:border-fg-faint hover:text-fg",
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
                <span
                  className={cn(
                    "ml-1 inline-flex items-center gap-1.5 text-small",
                    mark === "clashes" ? "text-warning" : "text-fg-secondary",
                  )}
                >
                  {mark === "fits" ? <Check /> : mark === "clashes" ? <Cross /> : <Minus />}
                  {mark === "fits" ? "Fits" : mark === "clashes" ? "Clashes" : "Given up"}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={state}>
        {state === "clash"
          ? `The principle clashes with ${count(clashing.length, "judgement")} you keep. Revise the principle, or give a judgement up.`
          : state === "equilibrium"
            ? "Equilibrium: the principle fits every judgement, and none was given up."
            : wouldFit
              ? `No clashes, and this principle fits the ${givenUp === 1 ? "judgement" : "judgements"} you gave up as well: take ${givenUp === 1 ? "it" : "them"} back.`
              : `No clashes, but only by giving up ${count(givenUp, "judgement")}. A better principle might keep them.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={kept.every(Boolean)} onClick={() => setKept(CASES.map(() => true))}>
          Keep every judgement
        </Control>
      </ControlRow>
    </Figure>
  );
}
