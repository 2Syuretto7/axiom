"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "vague" | "sharp";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "vague", label: "Vague" },
  { key: "sharp", label: "Sharp" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "a heap of sand",
    answer: "vague",
    why: "Some piles are borderline, and counting the grains does not settle them.",
  },
  {
    text: "an even number",
    answer: "sharp",
    why: "Every whole number is even or not, with no borderline cases.",
  },
  {
    text: "tall",
    answer: "vague",
    why: "Someone of 1.78 m is borderline, though their height is known exactly.",
  },
  {
    text: "aged 18 or over",
    answer: "sharp",
    why: "It starts to apply on a fixed birthday.",
  },
  {
    text: "bald",
    answer: "vague",
    why: "A thinning head is borderline, whatever the count of hairs.",
  },
  {
    text: "a prime number",
    answer: "sharp",
    why: "Every whole number above 1 is prime or not, and the test always gives an answer.",
  },
  {
    text: "a child",
    answer: "vague",
    why: "Teenagers are borderline cases, though the law draws its own line at 18.",
  },
  {
    text: "a number that rounds to 2650 to the nearest ten",
    answer: "sharp",
    why: "The rule draws exact lines, at 2645 and at 2655.",
  },
];

/** Sort words and phrases into vague ones, with borderline cases, and sharp ones. */
export function VaguenessSorter() {
  return (
    <Figure
      kind="vagueness-sorter"
      title="Vague or sharp"
      description={
        <>
          Eight words and phrases, each to be sorted as vague, with borderline cases that no further
          fact would settle, or sharp, with none. Every vague word has a sorites series, a line of
          cases each barely different from the next; a sharp one does not. Checking marks each one
          right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is there a case where you could know every fact and still not know whether it applies?"
      />
    </Figure>
  );
}
