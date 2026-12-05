"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "means" | "side";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "means", label: "As a means" },
  { key: "side", label: "As a side effect" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Switch: you turn the tram onto a side track, where it kills one worker, to save five.",
    answer: "side",
    why: "If the worker were not there, turning the tram would save the five just as well.",
  },
  {
    text: "Footbridge: you push a man off a bridge so that his body stops the tram before it reaches five.",
    answer: "means",
    why: "Without his body the plan fails: his being hit is how the five are saved.",
  },
  {
    text: "Transplant: a surgeon kills one visitor to give his organs to five patients.",
    answer: "means",
    why: "The organs are his, so his death is how the five are saved.",
  },
  {
    text: "A doctor gives a dying patient enough morphine to stop her pain, foreseeing that it will also shorten her life a little.",
    answer: "side",
    why: "The pain would be relieved just as well if her life were not shortened.",
  },
  {
    text: "Bombers destroy a weapons factory, foreseeing that people living beside it will be killed.",
    answer: "side",
    why: "Had no one lived nearby, destroying the factory would succeed just as well.",
  },
  {
    text: "Bombers kill people in a town to frighten their government into surrendering.",
    answer: "means",
    why: "The deaths are what is meant to frighten the government.",
  },
  {
    text: "Loop: you turn the tram onto a side track that rejoins the main track, where one worker's body will stop it before it reaches the five.",
    answer: "means",
    why: "If the worker were not there, the tram would go round the loop and kill the five.",
  },
];

/** Sort harms by whether they are a means to the good or a side effect of it. */
export function DoubleEffectSorter() {
  return (
    <Figure
      kind="double-effect-sorter"
      title="Means or side effect"
      description={
        <>
          Seven acts that cause a death or a harm, each to be sorted by how the harm figures in the
          plan: as a means, when the plan works only because of the harm, or as a side effect,
          foreseen but not needed. The test is to ask whether the plan would still work if the
          person harmed were not there. Checking marks each one right or not, and says why for the
          right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: would the plan still work if the person harmed were not there?"
      />
    </Figure>
  );
}
