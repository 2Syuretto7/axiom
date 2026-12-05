"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "answer" | "counter" | "aporia";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "answer", label: "An answer" },
  { key: "counter", label: "A counterexample" },
  { key: "aporia", label: "At a loss" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Cephalus: justice is telling the truth and giving back what you owe.",
    answer: "answer",
    why: "It offers a definition of justice to be tested.",
  },
  {
    text: "Socrates: should you give a weapon back to a friend who has lost his mind?",
    answer: "counter",
    why: "It meets the condition, giving back what you owe, but it is not just.",
  },
  {
    text: "Laches: courage is standing firm in battle.",
    answer: "answer",
    why: "It offers a definition of courage.",
  },
  {
    text: "Socrates: some soldiers fight bravely while they retreat.",
    answer: "counter",
    why: "They are courageous without standing firm, so the condition is not necessary.",
  },
  {
    text: "Laches: then courage is endurance of the soul.",
    answer: "answer",
    why: "A revised answer is still an answer, to be tested in its turn.",
  },
  {
    text: "Socrates: but foolish endurance is not admirable, and courage is.",
    answer: "counter",
    why: "Foolish endurance meets the condition but is not courage.",
  },
  {
    text: "Socrates: so we have not found what courage is.",
    answer: "aporia",
    why: "The examination ends with no answer standing.",
  },
];

/** Sort the lines of two Socratic examinations by the step each one takes. */
export function ElenchusSorter() {
  return (
    <Figure
      kind="elenchus-sorter"
      title="Steps of an examination"
      description={
        <>
          Seven lines from two of Socrates&apos; examinations, in order: Cephalus on justice, from
          Plato&apos;s Republic, and Laches on courage. Each is to be sorted by the step it takes:
          an answer to the question what something is, a counterexample that tests an answer, or an
          admission that no answer has survived. Checking marks each one right or not, and says why
          for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: does the line offer a definition, test one with a case, or admit that none has survived?"
      />
    </Figure>
  );
}
