"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "metaphysics" | "epistemology" | "ethics" | "logic";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "metaphysics", label: "Metaphysics" },
  { key: "epistemology", label: "Epistemology" },
  { key: "ethics", label: "Ethics" },
  { key: "logic", label: "Logic" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Does time really pass, or is its passing an illusion?",
    answer: "metaphysics",
    why: "It asks what time is like: a question about what there is.",
  },
  {
    text: "Can anyone know what will happen tomorrow?",
    answer: "epistemology",
    why: "It asks what knowledge is possible.",
  },
  {
    text: "Is it ever right to break a promise?",
    answer: "ethics",
    why: "It asks how we should act.",
  },
  {
    text: "Does anything at all follow from premises that contradict each other?",
    answer: "logic",
    why: "It asks what follows from what.",
  },
  {
    text: "Do numbers exist, or did people invent them?",
    answer: "metaphysics",
    why: "It asks whether a kind of thing exists.",
  },
  {
    text: "Is a belief justified when it comes from a reliable method, even if you cannot say why?",
    answer: "epistemology",
    why: "It asks what makes a belief justified.",
  },
  {
    text: "Do we owe more to people near us than to strangers far away?",
    answer: "ethics",
    why: "It asks what we owe to others.",
  },
  {
    text: 'Is "if P then Q" true whenever P is false?',
    answer: "logic",
    why: "It asks when a conditional is true, a question about the connectives.",
  },
];

/** Sort philosophical questions into the four central branches. */
export function BranchSorter() {
  return (
    <Figure
      kind="branch-sorter"
      title="Branch sorter"
      description={
        <>
          Eight philosophical questions, each to be sorted into one of the four central branches:
          metaphysics, about what there is; epistemology, about what we can know; ethics, about how
          we should act; and logic, about what follows from what. Checking marks each one right or
          not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is it about what there is, what we can know, how we should act, or what follows from what?"
      />
    </Figure>
  );
}
