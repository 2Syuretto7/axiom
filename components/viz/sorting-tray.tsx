"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "statement" | "question" | "command" | "vague";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "statement", label: "Statement" },
  { key: "question", label: "Question" },
  { key: "command", label: "Command" },
  { key: "vague", label: "Too vague" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Seven is greater than five.",
    answer: "statement",
    why: "It is true, and it could not be both true and false.",
  },
  {
    text: "Seven is less than five.",
    answer: "statement",
    why: "It is false, and a false statement is still a statement.",
  },
  {
    text: "Is seven greater than five?",
    answer: "question",
    why: "It asks for an answer and claims nothing.",
  },
  {
    text: "Add seven to five.",
    answer: "command",
    why: "It tells you to do something, and doing it is neither true nor false.",
  },
  {
    text: "Seven is a big number.",
    answer: "vague",
    why: "Big compared with what? Until that is fixed, it is neither true nor false.",
  },
  {
    text: "Every even number greater than 2 is the sum of two primes.",
    answer: "statement",
    why: "Nobody yet knows whether it is true, but it is either true or false. This is Goldbach's conjecture.",
  },
  {
    text: "There are exactly 412 pages in this book.",
    answer: "statement",
    why: "Counting the pages settles it, true or false.",
  },
  { text: "Please shut the door.", answer: "command", why: "A polite command is still a command." },
];

/** Sort sentences into statements, questions, commands and the too vague to be either. */
export function SortingTray() {
  return (
    <Figure
      kind="sorting-tray"
      title="Sorting tray"
      description={
        <>
          Eight sentences, each to be sorted as a statement, a question, a command, or too vague to
          be true or false. A statement is a sentence that is either true or false, even when nobody
          yet knows which. Checking marks each sentence right or not, and says why for the right
          ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: could this sentence be true or false, as it stands?"
      />
    </Figure>
  );
}
