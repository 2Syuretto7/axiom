"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "charitable" | "uncharitable";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "charitable", label: "Charitable" },
  { key: "uncharitable", label: "Uncharitable" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: 'Said: "Two minuses make a plus." Read as: subtracting a negative number is the same as adding its opposite.',
    answer: "charitable",
    why: "It is true, and it is the rule the slogan stands for: a − (−b) = a + b.",
  },
  {
    text: 'Said: "Two minuses make a plus." Read as: adding two negative numbers always gives a positive number.',
    answer: "uncharitable",
    why: "It is false, since −2 + (−3) = −5, and it is not what the speaker meant.",
  },
  {
    text: `Said: "Nobody goes to that café any more, it's too crowded." Read as: the speaker's friends have stopped going because it is always full.`,
    answer: "charitable",
    why: "It makes sense of both halves of the sentence, as the speaker intended.",
  },
  {
    text: `Said: "Nobody goes to that café any more, it's too crowded." Read as: the café is empty and full at the same time.`,
    answer: "uncharitable",
    why: "It turns a normal sentence into a contradiction nobody meant.",
  },
  {
    text: `Said: "You can't trust the weather forecast." Read as: every forecast ever made has been wrong.`,
    answer: "uncharitable",
    why: "It is obviously false, and far stronger than anything the speaker meant.",
  },
  {
    text: `Said: "You can't trust the weather forecast." Read as: forecasts are wrong often enough that you should not rely on one when it matters.`,
    answer: "charitable",
    why: "It is plausible, and it is the point the speaker was making.",
  },
];

/** Sort readings of things people say as charitable or not. */
export function CharitySorter() {
  return (
    <Figure
      kind="charity-sorter"
      title="Charity sorter"
      description={
        <>
          Six readings of three things people say, each to be sorted as charitable or uncharitable.
          A charitable reading is faithful to what was said and makes the best sense of it; an
          uncharitable one takes the words in a sense that is false or absurd and that the speaker
          did not mean. Checking marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: would the speaker accept this as what they meant, and is it the most sensible reading?"
      />
    </Figure>
  );
}
