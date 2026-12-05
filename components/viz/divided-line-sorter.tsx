"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "imagining" | "belief" | "thinking" | "understanding";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "imagining", label: "Imagining" },
  { key: "belief", label: "Belief" },
  { key: "thinking", label: "Thinking" },
  { key: "understanding", label: "Understanding" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "A prisoner in the cave takes the shadow of a horse for a horse.",
    answer: "imagining",
    why: "A shadow is an image, taken here for the thing itself.",
  },
  {
    text: "Someone takes the reflection of a tree in a pond for a real tree.",
    answer: "imagining",
    why: "A reflection is an image, the lowest part of the line.",
  },
  {
    text: "A farmer judges by looking that the horse in the field is healthy.",
    answer: "belief",
    why: "It trusts what the eyes show of a visible thing.",
  },
  {
    text: "A student measures the diagonal of a drawn square and finds that it is 1.41 cm.",
    answer: "belief",
    why: "A measurement is a belief about a visible thing, the drawn square.",
  },
  {
    text: "A geometer uses a drawn square to prove that its diagonal squared is twice its side squared.",
    answer: "thinking",
    why: "It reasons about the square itself, using a visible figure as an aid.",
  },
  {
    text: "A mathematician reasons from the assumption that every whole number is even or odd.",
    answer: "thinking",
    why: "Mathematics reasons from assumptions it does not itself examine.",
  },
  {
    text: "A philosopher grasps what justice itself is, by reason alone, with no examples or pictures.",
    answer: "understanding",
    why: "It reaches a Form by reason alone, the top of the line.",
  },
];

/** Place kinds of thinking on Plato's divided line. */
export function DividedLineSorter() {
  return (
    <Figure
      kind="divided-line-sorter"
      title="The divided line"
      description={
        <>
          Seven kinds of thinking, each to be placed on Plato&apos;s divided line: imagining, taking
          images for real; belief, trusting visible things; thinking, reasoning from assumptions
          with the help of visible figures, as mathematics does; or understanding, grasping the
          Forms by reason alone. Checking marks each one right or not, and says why for the right
          ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: is it about images, visible things, reasoning from figures and assumptions, or reason alone?"
      />
    </Figure>
  );
}
