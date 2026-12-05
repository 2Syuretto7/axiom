"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "senses" | "dream" | "demon";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "senses", label: "The senses deceive" },
  { key: "dream", label: "Dreaming" },
  { key: "demon", label: "The evil demon" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "That the far-off tower is round.",
    answer: "senses",
    why: "Things far away are what the senses most often get wrong.",
  },
  {
    text: "That the stick half in the water is bent.",
    answer: "senses",
    why: "Light in water fools the eye; touch or a second look corrects it.",
  },
  {
    text: "That I am sitting by the fire in my dressing gown.",
    answer: "dream",
    why: "Descartes had dreamed exactly this while he lay in bed.",
  },
  {
    text: "That I have hands.",
    answer: "dream",
    why: "Close and clear as it is, a dream could show it just as vividly.",
  },
  {
    text: "That two and three make five.",
    answer: "demon",
    why: "It is true awake or asleep; only a deceiver of reasoning itself could make it doubtful.",
  },
  {
    text: "That a square has four sides.",
    answer: "demon",
    why: "Geometry survives the dream, so only the demon reaches it.",
  },
  {
    text: "That there are shapes and colours at all.",
    answer: "demon",
    why: "Even a dream is built from shapes and colours, so only the demon reaches them.",
  },
];

/** Sort beliefs by the first of Descartes's three doubts that reaches them. */
export function DoubtSorter() {
  return (
    <Figure
      kind="doubt-sorter"
      title="Which doubt reaches it?"
      description={
        <>
          Seven beliefs, each to be sorted by the first of Descartes&apos;s three doubts that
          reaches it: the senses deceive us about things small or far away; any experience of the
          world might be a dream; or an evil demon might deceive us even in arithmetic. Checking
          marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: which is the first doubt that reaches it: the senses' errors, dreaming, or a deceiver of reason itself?"
      />
    </Figure>
  );
}
