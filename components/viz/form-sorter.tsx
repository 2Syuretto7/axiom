"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "A" | "E" | "I" | "O";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "A", label: "A: all" },
  { key: "E", label: "E: no" },
  { key: "I", label: "I: some" },
  { key: "O", label: "O: some not" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Whales are mammals.",
    answer: "A",
    why: "All whales are mammals: the plural with no quantifier speaks of every whale.",
  },
  {
    text: "Nothing that glitters is gold.",
    answer: "E",
    why: "No glittering things are gold things.",
  },
  {
    text: "There are birds that cannot fly.",
    answer: "O",
    why: "Some birds are not things that can fly.",
  },
  {
    text: "Only members may vote.",
    answer: "A",
    why: 'All voters are members: "only" turns the sentence round.',
  },
  {
    text: "Not every prime is odd.",
    answer: "O",
    why: 'Some primes are not odd numbers: "not every" denies the A, and its contradictory is the O.',
  },
  {
    text: "At least one philosopher is a logician.",
    answer: "I",
    why: 'Some philosophers are logicians: "some" means at least one.',
  },
  {
    text: "All that glitters is not gold.",
    answer: "O",
    why: "Read for its meaning: some glittering things are not gold. The proverb does not say that nothing that glitters is gold.",
  },
  {
    text: "No reptile has fur.",
    answer: "E",
    why: "No reptiles are furry things.",
  },
];

/** Sort ordinary sentences by the categorical form they say. */
export function FormSorter() {
  return (
    <Figure
      kind="form-sorter"
      title="Form sorter"
      description={
        <>
          Eight ordinary sentences, each to be sorted by the categorical form it says in standard
          form: A, all S are P; E, no S are P; I, some S are P; or O, some S are not P. Watch for
          &ldquo;only&rdquo;, &ldquo;not every&rdquo; and &ldquo;all &hellip; not&rdquo;. Checking
          marks each one right or not, and gives the standard form of the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: put the sentence into standard form first, then read off its quantity and quality."
      />
    </Figure>
  );
}
