"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "keep" | "cut";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "keep", label: "Keep" },
  { key: "cut", label: "Cut" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Since the dawn of time, humans have wondered about the mysteries of the universe.",
    answer: "cut",
    why: "A grand opening says nothing about the thesis.",
  },
  {
    text: "I will argue that a thought experiment can refute a philosophical claim, even though the case it describes is only imagined.",
    answer: "keep",
    why: "It states the thesis and the plan.",
  },
  {
    text: "Many philosophical claims are about every possible case, so one possible case where such a claim fails refutes it.",
    answer: "keep",
    why: "It is the key premise of the argument.",
  },
  {
    text: "Einstein used thought experiments, and he was a genius, so they must work.",
    answer: "cut",
    why: "It appeals to authority instead of giving a reason.",
  },
  {
    text: "The strongest objection is that an imagined case may not really be possible, and then it refutes nothing.",
    answer: "keep",
    why: "It states the strongest objection fairly.",
  },
  {
    text: "In reply, I grant that the case must be possible, and argue that a careful description, checked for hidden contradictions, is good evidence that it is.",
    answer: "keep",
    why: "It meets the objection, conceding what is right in it.",
  },
  {
    text: "Thought experiments are also used in physics, in ethics and in law, and there are many interesting examples.",
    answer: "cut",
    why: "A survey of examples does not move the argument forward.",
  },
];

/** Sort the sentences of a draft essay into those to keep and those to cut. */
export function EssaySorter() {
  return (
    <Figure
      kind="essay-sorter"
      title="Essay sorter"
      description={
        <>
          Seven sentences from a draft essay arguing that thought experiments can refute
          philosophical claims, each to be kept or cut. A sentence earns its place by stating,
          arguing for, testing or defending the thesis; grand openings, appeals to authority and
          surveys of examples do none of these. Checking marks each one right or not, and says why
          for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: does this sentence state, argue for, test or defend the thesis?"
      />
    </Figure>
  );
}
