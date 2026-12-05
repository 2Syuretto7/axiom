"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "fair" | "flawed";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "fair", label: "Fair test" },
  { key: "flawed", label: "Flawed test" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Claim: people are just only because they fear being caught. Case: a ring makes its wearer invisible at will, and nothing else about their life changes.",
    answer: "fair",
    why: "It removes the fear of being caught and holds everything else fixed.",
  },
  {
    text: "Claim: people are just only because they fear being caught. Case: a ring makes its wearer invisible, and also makes them rich whenever they steal.",
    answer: "flawed",
    why: "Two things change at once: the risk of being caught and the size of the reward.",
  },
  {
    text: "Claim: only experiences matter. Case: a perfectly safe machine gives you any experiences you wish, for life.",
    answer: "fair",
    why: "Only one thing changes: your experiences come from the machine instead of the world.",
  },
  {
    text: "Claim: only experiences matter. Case: a stranger's machine gives you pleasant experiences, but may break down at any time.",
    answer: "flawed",
    why: "Fear of a breakdown, not the value of experience, may drive the verdict.",
  },
  {
    text: "Claim: every number ending in 5 is odd. Case: an even number that ends in 5.",
    answer: "flawed",
    why: "No such number is possible, so the case cannot be coherently imagined.",
  },
  {
    text: "Claim: heavier bodies fall faster. Case: a heavy stone tied to a light one, dropped together.",
    answer: "fair",
    why: "It shows that the claim predicts two different speeds for one case.",
  },
];

/** Sort thought experiments into fair tests of their claims and flawed ones. */
export function ThoughtExperimentSorter() {
  return (
    <Figure
      kind="thought-experiment-sorter"
      title="Thought experiment sorter"
      description={
        <>
          Six thought experiments, each with the claim it tests, to be sorted as a fair test or a
          flawed one. A fair test describes a possible case that changes only the thing being
          tested; a flawed one is impossible, or changes two things at once. Checking marks each one
          right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is the case possible, and does it change only the thing being tested?"
      />
    </Figure>
  );
}
