"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "sound" | "unsound" | "invalid";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "sound", label: "Sound" },
  { key: "unsound", label: "Valid but unsound" },
  { key: "invalid", label: "Invalid" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Every multiple of 4 is even. 12 is a multiple of 4. So 12 is even.",
    answer: "sound",
    why: "The conclusion follows, and both premises are true.",
  },
  {
    text: "Every bird can fly. A penguin is a bird. So a penguin can fly.",
    answer: "unsound",
    why: "If the premises were true the conclusion would be, but the first premise is false.",
  },
  {
    text: "Some birds cannot fly. A penguin is a bird. So a penguin cannot fly.",
    answer: "invalid",
    why: "Every statement is true, but nothing about penguins follows from some birds not flying.",
  },
  {
    text: "All prime numbers are odd. 2 is a prime number. So 2 is odd.",
    answer: "unsound",
    why: "The form is valid, but 2 is a prime that is even, so the first premise is false.",
  },
  {
    text: "Delhi is in India. Mumbai is in India. So Delhi is north of Mumbai.",
    answer: "invalid",
    why: "All true, but being in India says nothing about which city is further north.",
  },
  {
    text: "Every whole number times 1 is itself. 9 is a whole number. So 9 × 1 = 9.",
    answer: "sound",
    why: "Valid, and its premises are true, so its conclusion must be true.",
  },
  {
    text: "Every even number is a multiple of 4. 6 is even. So 6 is a multiple of 4.",
    answer: "unsound",
    why: "Valid, but 6 itself shows the first premise is false.",
  },
];

/** Sort arguments as sound, valid but unsound, or invalid. */
export function SoundnessSorter() {
  return (
    <Figure
      kind="soundness-sorter"
      title="Soundness sorter"
      description={
        <>
          Seven short arguments, each to be sorted as sound, valid but unsound, or invalid. Ask
          first whether the conclusion follows from the premises; if it does not, the argument is
          invalid. If it does, ask whether every premise is true: if so it is sound, and if not it
          is valid but unsound. Checking marks each one right or not, and says why for the right
          ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: first ask whether it follows, then whether every premise is true."
      />
    </Figure>
  );
}
