"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { DILEMMAS, fallThrough } from "@/lib/viz/fallacies";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const UP_TO = 30;

const list = (ns: number[]) =>
  ns.length <= 1 ? ns.join("") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * An either-or claim about whole numbers, tested on 0 to 30. A number that
 * fits neither side is a third option, and one is enough to make the claim
 * false. Finding none on the screen is not a proof; the even-or-odd claim
 * needs the proof from the first batch.
 */
export function DilemmaTester() {
  const [key, setKey] = useState(DILEMMAS[0].key);
  const d = DILEMMAS.find((x) => x.key === key)!;
  const missed = fallThrough(d, UP_TO);

  return (
    <Figure
      kind="dilemma-tester"
      title="Dilemma tester"
      description={
        <>
          An either-or claim about whole numbers, tested on every number from 0 to 30. Numbers that
          fit one side or the other are plain. Numbers that fit neither are outlined: each is a
          third option, and a single one makes the claim false. When none falls through, the claim
          survives the test, which is evidence and not a proof.
        </>
      }
    >
      <Choice
        label="Claim"
        value={key}
        options={DILEMMAS.map((x) => ({ value: x.key, label: x.label }))}
        onChange={setKey}
      />
      <p className="mt-4 text-body text-fg">{d.claim}</p>
      <ol
        aria-hidden="true"
        data-testid="numbers"
        className="mt-4 grid grid-cols-8 gap-1 font-mono text-small tabular-nums"
      >
        {Array.from({ length: UP_TO + 1 }, (_, n) => {
          const fits = d.fits(n);
          return (
            <li
              key={n}
              data-fits={String(fits)}
              className={cn(
                "flex h-9 items-center justify-center border",
                fits ? "border-line text-fg-secondary" : "border-2 border-warning text-warning",
              )}
            >
              {n}
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={missed.length ? "false-dilemma" : "no-gap"}>
        {missed.length
          ? `${list(missed)} ${missed.length === 1 ? "is" : "are"} neither ${d.sides[0]} nor ${d.sides[1]}. One such number is a third option, so the either-or is false.`
          : `Every number from 0 to ${UP_TO} is ${d.sides[0]} or ${d.sides[1]}. A test on some numbers is no proof for all of them${d.proof ? `, but here there is one: ${d.proof.toLowerCase()}` : "."}`}
      </VizStatus>
    </Figure>
  );
}
