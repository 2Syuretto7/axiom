"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "good" | "weakened";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "good", label: "Good evidence" },
  { key: "weakened", label: "Weakened" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "However the case is described, nearly everyone judges that torturing a cat for fun is wrong.",
    answer: "good",
    why: "It is stable across descriptions and widely shared.",
  },
  {
    text: "People approve a health plan described as saving 200 of 600 lives, and reject it when told that 400 of the 600 will die.",
    answer: "weakened",
    why: "Both descriptions give the same outcome, so the verdict follows the wording.",
  },
  {
    text: "A shop owner feels sure that a rule closing shops on Sundays is unjust.",
    answer: "weakened",
    why: "The verdict favours the person judging, so it needs a second look.",
  },
  {
    text: "Asked whether a person copied atom by atom on Mars is the same person, careful thinkers give firm and opposite answers.",
    answer: "weakened",
    why: "The case is far from experience, and careful people disagree.",
  },
  {
    text: "Almost everyone who understands the stopped-clock case judges that the person looking did not know the time.",
    answer: "good",
    why: "It concerns a familiar situation, survives reflection and is widely shared.",
  },
  {
    text: "Readers judge a case differently depending on which case they read just before it.",
    answer: "weakened",
    why: "The verdict shifts with the order of the cases, which is irrelevant.",
  },
];

/** Sort intuitions into good evidence and those weakened by how they arose. */
export function IntuitionSorter() {
  return (
    <Figure
      kind="intuition-sorter"
      title="Intuition sorter"
      description={
        <>
          Six intuitions, each with how it came about, to be sorted as good evidence or weakened.
          Wording, the order of cases, self-interest, distance from experience and careful
          disagreement weaken an intuition; stability, agreement and familiar cases strengthen it.
          Checking marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: would the verdict survive a change of wording or order, and does it favour the person judging?"
      />
    </Figure>
  );
}
