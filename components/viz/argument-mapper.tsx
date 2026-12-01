"use client";

import { useState } from "react";
import { Choice } from "./controls";
import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Role = "premise" | "conclusion" | "neither";

const BINS: Array<{ key: Role; label: string }> = [
  { key: "premise", label: "Premise" },
  { key: "conclusion", label: "Conclusion" },
  { key: "neither", label: "Neither" },
];

type Passage = { name: string; cards: SortCard<Role>[] };

const PASSAGES: Passage[] = [
  {
    name: "The shop",
    cards: [
      {
        text: "The shop must be shut today.",
        answer: "conclusion",
        why: "This is what the rest is offered as a reason for.",
      },
      {
        text: "It is a public holiday.",
        answer: "premise",
        why: "It is offered as a reason to think the shop is shut.",
      },
      {
        text: "The shop never opens on public holidays.",
        answer: "premise",
        why: "Together with the holiday, it gives the conclusion.",
      },
      {
        text: "I had wanted to buy some rice.",
        answer: "neither",
        why: "True or not, it is no reason for the shop being shut.",
      },
    ],
  },
  {
    name: "The sum",
    cards: [
      {
        text: "Any number that is two times a whole number is even.",
        answer: "premise",
        why: "A general fact the argument relies on.",
      },
      {
        text: "So 14 is even.",
        answer: "conclusion",
        why: "The word so marks it: this is what is being argued for.",
      },
      {
        text: "Fourteen is two times seven.",
        answer: "premise",
        why: "The particular fact that, with the definition, gives the conclusion.",
      },
      {
        text: "Seven is my lucky number.",
        answer: "neither",
        why: "It plays no part in the reasoning.",
      },
    ],
  },
];

/**
 * Find the parts of an argument: which sentences are reasons (premises),
 * which is the claim they support (the conclusion), and which are just along
 * for the ride. Once all are right, the argument is shown in standard form.
 */
export function ArgumentMapper() {
  const [which, setWhich] = useState(0);
  const passage = PASSAGES[which];
  const premises = passage.cards.filter((c) => c.answer === "premise");
  const conclusion = passage.cards.find((c) => c.answer === "conclusion")!;

  return (
    <Figure
      kind="argument-mapper"
      title="Argument mapper"
      description={
        <>
          A short passage, one sentence per card. Mark each sentence as a premise (a reason
          offered), the conclusion (the claim the reasons support), or neither. When every card is
          right, the argument appears in standard form: the premises numbered, then the conclusion
          under a line.
        </>
      }
    >
      <Choice
        label="Passage"
        value={which}
        options={PASSAGES.map((p, i) => ({ value: i, label: p.name }))}
        onChange={setWhich}
      />
      <div className="mt-5">
        <Sorter
          key={which}
          bins={BINS}
          cards={passage.cards}
          retry="Look again: is this offered as a reason, is it what the reasons support, or neither?"
          after={
            <div
              className="border border-line p-3 font-mono text-small"
              data-testid="standard-form"
            >
              <ol className="list-decimal space-y-1 pl-6">
                {premises.map((p) => (
                  <li key={p.text}>{p.text.replace(/^So /, "")}</li>
                ))}
              </ol>
              <p className="mt-2 border-t border-fg-faint pt-2">
                So: {conclusion.text.replace(/^So /, "")}
              </p>
            </div>
          }
        />
      </div>
    </Figure>
  );
}
