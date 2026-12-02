"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type Chain = {
  key: string;
  label: string;
  /** The claim, then each answer to "why believe that?". */
  steps: string[];
  /** How the chain ends: back at an earlier step, or at something checkable. */
  end: { circular: true; back: number; note: string } | { circular: false; note: string };
};

const CHAINS: Chain[] = [
  {
    key: "book",
    label: "The book",
    steps: [
      "This book is always right.",
      "It says so on its first page.",
      "The first page is right because the book is always right.",
    ],
    end: {
      circular: true,
      back: 0,
      note: "The last answer is the claim you started with. The chain is a circle of two steps.",
    },
  },
  {
    key: "smoking",
    label: "Smoking",
    steps: ["Smoking is harmful.", "It damages your health."],
    end: {
      circular: true,
      back: 0,
      note: "To damage your health is to be harmful. The reason is the claim again, in other words.",
    },
  },
  {
    key: "bridge",
    label: "The bridge",
    steps: [
      "This bridge can carry a 10-tonne lorry.",
      "It was built to carry 40 tonnes.",
      "The engineers' calculations say so, and anyone trained can check them; last month it was tested with 20 tonnes on it.",
    ],
    end: {
      circular: false,
      note: "The chain ends in calculations and a test that a doubter can check for themselves.",
    },
  },
];

/**
 * Ask "why believe that?" of each reason in turn. A circular chain comes back
 * to the claim it set out to support; a good one ends in something the doubter
 * can check without first accepting the claim.
 */
export function ReasonChain() {
  const [key, setKey] = useState(CHAINS[0].key);
  const [shown, setShown] = useState(1);
  const chain = CHAINS.find((c) => c.key === key)!;
  const done = shown === chain.steps.length;
  const verdict = !done ? "asking" : chain.end.circular ? "circular" : "grounded";
  const back = chain.end.circular ? chain.end.back : -1;

  return (
    <Figure
      kind="reason-chain"
      title="Reason chain"
      description={
        <>
          A claim and a chain of reasons for it, revealed one at a time by asking why believe that.
          In a circular chain the last answer leads back to the claim itself, or restates it in
          other words, and the step it returns to is marked. In a grounded chain the answers end in
          something a doubter can check without already accepting the claim.
        </>
      }
    >
      <Choice
        label="Argument"
        value={key}
        options={CHAINS.map((c) => ({ value: c.key, label: c.label }))}
        onChange={(k) => {
          setKey(k);
          setShown(1);
        }}
      />
      <ol className="mt-5 space-y-3" data-testid="chain">
        {chain.steps.slice(0, shown).map((s, i) => (
          <li
            key={`${chain.key}-${i}`}
            data-step={i}
            data-repeat={done && i === back ? "true" : undefined}
            className={cn(
              "border-l-2 pl-3 text-body",
              done && i === back ? "border-warning text-fg" : "border-line text-fg",
            )}
          >
            <span className="mr-2 font-mono text-small text-fg-faint">
              {i === 0 ? "Claim" : "Why?"}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <VizStatus verdict={verdict}>
        {!done
          ? `Ask why believe ${shown === 1 ? "the claim" : "that"}, and see where the answer leads.`
          : chain.end.circular
            ? `${chain.end.note} It gives a doubter no reason at all.`
            : `${chain.end.note} The reasons support the claim without assuming it.`}
      </VizStatus>
      <ControlRow>
        <Control disabled={done} onClick={() => setShown((k) => k + 1)}>
          Ask why
        </Control>
        <Control disabled={shown === 1} onClick={() => setShown(1)}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
