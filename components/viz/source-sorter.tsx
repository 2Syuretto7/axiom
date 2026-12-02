"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "fallacy" | "fair";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "fallacy", label: "Fallacy" },
  { key: "fair", label: "Fair point" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "She says the new road plan is badly costed, but she lives on the far side of town, so we can ignore her figures.",
    answer: "fallacy",
    why: "Her figures are right or wrong whoever adds them up. Where she lives says nothing about them.",
  },
  {
    text: "The witness has been caught lying under oath before, so his word alone should not convict anyone.",
    answer: "fair",
    why: "Testimony rests on the person's word, so their record of honesty is real evidence about it.",
  },
  {
    text: "Every independent engineer who has examined the bridge says it is safe, so it is very probably safe.",
    answer: "fair",
    why: "Experts in the right field, checking independently and agreeing: a strong appeal to authority.",
  },
  {
    text: "A famous cricketer says this diet cures diabetes, so it does.",
    answer: "fallacy",
    why: "Fame in cricket is no expertise in medicine. The authority is outside its field.",
  },
  {
    text: "Millions of people believe the full moon makes people behave strangely, so it must be true.",
    answer: "fallacy",
    why: "Numbers of believers are weak evidence when they have not each checked for themselves.",
  },
  {
    text: "You tell me to exercise more, but you never exercise, so your argument is worthless.",
    answer: "fallacy",
    why: "Whether the speaker follows the advice has no bearing on whether the advice is good.",
  },
  {
    text: "Most of the passengers heard the announcement say platform 4, so the train is probably at platform 4.",
    answer: "fair",
    why: "Each passenger heard it independently, so their agreement is real evidence.",
  },
  {
    text: "The study praising the drug was paid for by the company that makes it, so its methods deserve a careful check.",
    answer: "fair",
    why: "A reason to check the reasons, not to throw them out unread: that is fair.",
  },
];

/** Sort appeals to the source of a claim as fallacies or fair points. */
export function SourceSorter() {
  return (
    <Figure
      kind="source-sorter"
      title="Source sorter"
      description={
        <>
          Eight replies that point to who holds a claim: a person&apos;s character or conduct, an
          authority, or a crowd. Each is to be sorted as a fallacy or a fair point. A fair point
          uses facts about the source where the claim rests on the source&apos;s word; a fallacy
          uses them to dismiss or prove a claim that rests on reasons. Checking marks each one right
          or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: does the claim rest on this person's word, or on reasons anyone could check?"
      />
    </Figure>
  );
}
