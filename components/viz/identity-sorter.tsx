"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "numerical" | "qualitative";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "numerical", label: "Numerical" },
  { key: "qualitative", label: "Qualitative" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "My neighbour and I drive the same car: the same model, in the same colour.",
    answer: "qualitative",
    why: "There are two cars, alike in model and colour.",
  },
  {
    text: "This is the same car I bought ten years ago, with new tyres and a new engine.",
    answer: "numerical",
    why: "It is one car, changed over time.",
  },
  {
    text: "Identical twins have the same face.",
    answer: "qualitative",
    why: "Two faces, exactly or nearly alike.",
  },
  {
    text: "The evening star is the same planet as the morning star: both are Venus.",
    answer: "numerical",
    why: "Two names turn out to name one planet.",
  },
  {
    text: "I ordered the same dish as you.",
    answer: "qualitative",
    why: "Two plates of food of one kind.",
  },
  {
    text: "The teacher who taught me at school is the same person who now runs it.",
    answer: "numerical",
    why: "One person, met at two times.",
  },
  {
    text: "The Ganga at Varanasi is the same river it was a thousand years ago.",
    answer: "numerical",
    why: "One river, though its water has changed.",
  },
];

/** Sort uses of "the same" into numerical and qualitative identity. */
export function IdentitySorter() {
  return (
    <Figure
      kind="identity-sorter"
      title="Which sameness?"
      description={
        <>
          Seven sentences that use &quot;the same&quot;, each to be sorted by the sameness they
          mean: numerical identity, being one and the same thing, or qualitative identity, two
          things exactly alike. Checking marks each one right or not, and says why for the right
          ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is there one thing here, counted once, or two things that are alike?"
      />
    </Figure>
  );
}
