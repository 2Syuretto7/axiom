"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "strengthens" | "irrelevant" | "weakens";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "strengthens", label: "Strengthens" },
  { key: "irrelevant", label: "Irrelevant" },
  { key: "weakens", label: "Weakens" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Mouse livers and human livers both clear medicines from the blood.",
    answer: "strengthens",
    why: "A relevant likeness: the conclusion is about liver damage.",
  },
  {
    text: "Mice and people both have two eyes.",
    answer: "irrelevant",
    why: "A real likeness, but it has nothing to do with the liver.",
  },
  {
    text: "A mouse clears this kind of medicine much faster than a person does.",
    answer: "weakens",
    why: "A relevant difference: the medicine stays longer in a person, so it may do more harm.",
  },
  {
    text: "Mouse and human liver cells react in the same way to many known poisons.",
    answer: "strengthens",
    why: "Another relevant likeness, and evidence that the same explanation is at work in both.",
  },
  {
    text: "The mice were tested in a laboratory in Pune.",
    answer: "irrelevant",
    why: "Where the test happened does not bear on how livers work.",
  },
  {
    text: "Mice live for about two years; people live for decades.",
    answer: "weakens",
    why: "A relevant difference: harm that builds up over years would not show in a mouse.",
  },
];

/** Weigh the likenesses and differences behind an argument from analogy. */
export function AnalogySorter() {
  return (
    <Figure
      kind="analogy-sorter"
      title="Analogy weigher"
      description={
        <>
          The argument: a new medicine did not harm the livers of mice, so it probably will not harm
          the livers of people. Six facts about mice and people, each to be sorted by what it does
          to that argument: strengthens it, is irrelevant to it, or weakens it. Checking marks each
          one right or not, and says why for the right ones.
        </>
      }
    >
      <p className="border-l border-line pl-3 text-body text-fg-secondary" data-testid="argument">
        The medicine did not harm the livers of mice. So it probably will not harm the livers of
        people.
      </p>
      <div className="mt-5">
        <Sorter
          bins={BINS}
          cards={CARDS}
          retry="Look again: does this bear on livers and medicine, and if so, which way?"
        />
      </div>
    </Figure>
  );
}
