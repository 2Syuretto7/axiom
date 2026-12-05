"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "tracks" | "makes";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "tracks", label: "Approved because it is so" },
  { key: "makes", label: "So because it is approved" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "A thermometer reads 40 degrees, and the water is at 40 degrees.",
    answer: "tracks",
    why: "The reading responds to the temperature; it does not make the water hot.",
  },
  {
    text: "A move is legal in chess, and the rules of chess allow it.",
    answer: "makes",
    why: "A move is legal because the rules, which people adopted, say so.",
  },
  {
    text: "A careful examiner accepts a proof, and the proof is correct.",
    answer: "tracks",
    why: "The examiner accepts it because it is correct; accepting it does not make it correct.",
  },
  {
    text: "A batter is out, and the umpire has given the batter out.",
    answer: "makes",
    why: "Under the laws of cricket, the umpire's decision makes the batter out.",
  },
  {
    text: "A note is worth 500 rupees, and the Reserve Bank issued it as a 500-rupee note.",
    answer: "makes",
    why: "Its value is fixed by the bank that issued it, not found in the paper.",
  },
  {
    text: "A doctor diagnoses a broken bone, and the bone is broken.",
    answer: "tracks",
    why: "The diagnosis is right because the bone is broken; diagnosing it breaks nothing.",
  },
  {
    text: 'The word "dog" means dog, and speakers of English use it to mean dog.',
    answer: "makes",
    why: "A word means what it does because of how its speakers use it.",
  },
];

/** Sort facts and the approvals that go with them by which way the explanation runs. */
export function EuthyphroSorter() {
  return (
    <Figure
      kind="euthyphro-sorter"
      title="Which way round?"
      description={
        <>
          Seven pairs of a fact and an approval of it, each to be sorted by which way the
          explanation runs: the approval responds to what is already so, as a thermometer responds
          to heat, or the approval makes it so, as an umpire&apos;s decision makes a batter out.
          Checking marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: would it be so even if no one approved, or does the approval make it so?"
      />
    </Figure>
  );
}
