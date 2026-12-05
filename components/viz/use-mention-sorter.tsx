"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "thing" | "word";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "thing", label: "About the thing" },
  { key: "word", label: "About the word" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "Chennai is on the coast.",
    answer: "thing",
    why: "The word is used, to pick out a city, and the city is on the coast.",
  },
  {
    text: '"Chennai" has seven letters.',
    answer: "word",
    why: "The quotation marks show the word is mentioned: it is the name that has seven letters.",
  },
  {
    text: "Twelve has six factors.",
    answer: "thing",
    why: "Factors belong to the number, however it is written.",
  },
  {
    text: '"12" has two digits.',
    answer: "word",
    why: 'Digits belong to the numeral. "XII" names the same number with no digits at all.',
  },
  {
    text: '"Twelve" rhymes with "delve".',
    answer: "word",
    why: "Rhyming is a matter of sounds, so it is about the words.",
  },
  {
    text: "Twelve is more than seven.",
    answer: "thing",
    why: "Being larger is a fact about the numbers, not their names.",
  },
];

/** Sort sentences by what they are about: the thing a word picks out, or the word itself. */
export function UseMentionSorter() {
  return (
    <Figure
      kind="use-mention-sorter"
      title="Use and mention sorter"
      description={
        <>
          Six sentences, each to be sorted as about a thing or about a word. A sentence that uses a
          word is about the thing the word picks out; a sentence that mentions a word, usually in
          quotation marks, is about the word itself. Checking marks each one right or not, and says
          why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: could the sentence be true of a city or a number, or only of a name?"
      />
    </Figure>
  );
}
