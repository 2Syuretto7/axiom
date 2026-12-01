"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "valid" | "strong" | "weak";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "valid", label: "Valid" },
  { key: "strong", label: "Strong" },
  { key: "weak", label: "Weak" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "If the shop is open, its lights are on. The shop is open. So its lights are on.",
    answer: "valid",
    why: "If both premises are true, the conclusion cannot be false.",
  },
  {
    text: "A thousand voters chosen at random all over the city favour the new park by three to one. So most of the city's voters favour it.",
    answer: "strong",
    why: "Many cases, chosen to be like the whole: the conclusion is probable, though not guaranteed.",
  },
  {
    text: "My two neighbours both keep cats. So most people in the city keep cats.",
    answer: "weak",
    why: "Two cases, from one street, say very little about a whole city.",
  },
  {
    text: "The sun has risen every morning in recorded history. So it will rise tomorrow.",
    answer: "strong",
    why: "An enormous, unbroken record makes the conclusion very probable, but not certain.",
  },
  {
    text: "Every square of an even number is even. 36 is the square of 6, which is even. So 36 is even.",
    answer: "valid",
    why: "The conclusion is guaranteed by the premises: this was proved, not observed.",
  },
  {
    text: "My team won both times I wore my blue shirt. So they will win whenever I wear it.",
    answer: "weak",
    why: "Two cases, and nothing connecting a shirt to a result.",
  },
];

/** Sort arguments as valid, strong or weak. */
export function StrengthSorter() {
  return (
    <Figure
      kind="strength-sorter"
      title="Strength sorter"
      description={
        <>
          Six arguments, each to be sorted as valid, strong or weak. Valid means that if the
          premises are true the conclusion cannot be false. Strong means that if the premises are
          true the conclusion is probably true, without a guarantee. Weak means that even with true
          premises the conclusion is not probable. Checking marks each one right or not, and says
          why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: could the premises be true and the conclusion false? If so, how likely is it?"
      />
    </Figure>
  );
}
