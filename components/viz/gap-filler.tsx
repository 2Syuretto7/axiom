"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "fills" | "strong" | "gap";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "fills", label: "Fills the gap" },
  { key: "strong", label: "Too strong" },
  { key: "gap", label: "Leaves a gap" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Meera is a vegetarian, so she won't want the fish curry. Hidden premise: vegetarians do not eat fish.",
    answer: "fills",
    why: "It closes the gap, it is true, and it is what the speaker meant.",
  },
  {
    text: "Meera is a vegetarian, so she won't want the fish curry. Hidden premise: nobody eats fish curry.",
    answer: "strong",
    why: "It makes the argument valid, but it is false and far stronger than the speaker meant.",
  },
  {
    text: "Meera is a vegetarian, so she won't want the fish curry. Hidden premise: some vegetarians avoid fish.",
    answer: "gap",
    why: "It is true, but Meera might be a vegetarian who eats fish, so the conclusion still does not follow.",
  },
  {
    text: "The number is a multiple of 6, so it is even. Hidden premise: every multiple of 6 is a multiple of 2.",
    answer: "fills",
    why: "It links the premise to the conclusion, and it is true, since 6 = 2 × 3.",
  },
  {
    text: "The number is a multiple of 6, so it is even. Hidden premise: every whole number is even.",
    answer: "strong",
    why: "It gives the conclusion, but it is false, and it makes the stated premise pointless.",
  },
  {
    text: "The number is a multiple of 6, so it is even. Hidden premise: some multiples of 6 are even.",
    answer: "gap",
    why: '"Some" says nothing about this number, so the conclusion does not follow.',
  },
];

/** Sort candidate hidden premises: the right one, one far too strong, or one that leaves the gap open. */
export function GapFiller() {
  return (
    <Figure
      kind="gap-filler"
      title="Gap filler"
      description={
        <>
          Two arguments with a gap, and three candidate hidden premises for each, to be sorted. A
          premise fills the gap when it is plausible and makes the conclusion follow. It is too
          strong when it makes the conclusion follow but is false or far more than the speaker
          meant. It leaves a gap when it is true but the conclusion still does not follow. Checking
          marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: with this premise added, does the conclusion follow? And is the premise true, and no stronger than needed?"
      />
    </Figure>
  );
}
