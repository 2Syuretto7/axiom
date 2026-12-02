"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "meets" | "straw";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "meets", label: "Meets the view" },
  { key: "straw", label: "Straw man" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "View: some homework is unnecessary. Reply: so you think homework is pointless? Practice is how anyone learns anything.",
    answer: "straw",
    why: '"Some" has become "all". The reply refutes a view nobody stated.',
  },
  {
    text: "View: some homework is unnecessary. Reply: which homework? Most of what we set is practice the lessons need, so the unnecessary part may be smaller than you think.",
    answer: "meets",
    why: "It asks what the view covers and answers the view as stated.",
  },
  {
    text: "View: speed limits should be lower near schools at school times. Reply: so you want everyone crawling everywhere all day? The city would grind to a halt.",
    answer: "straw",
    why: "The conditions, near schools and at school times, have been dropped.",
  },
  {
    text: "View: speed limits should be lower near schools at school times. Reply: crossings with wardens already slow the traffic there at those times, so a lower limit would add little.",
    answer: "meets",
    why: "It argues against the actual proposal, at the places and times it names.",
  },
  {
    text: "View: the city should spend a little less on new roads and a little more on buses. Reply: tearing up the roads would ruin anyone who carries tools to work.",
    answer: "straw",
    why: "A small shift in spending has become tearing up the roads.",
  },
  {
    text: "View: the city should spend a little less on new roads and a little more on buses. Reply: bus use here has fallen for ten years even as fares dropped, so more money may not bring more riders.",
    answer: "meets",
    why: "It gives a reason to doubt that the shift in spending would work.",
  },
];

/** Sort replies as meeting the view they answer, or attacking a straw man. */
export function StrawManSorter() {
  return (
    <Figure
      kind="straw-man-sorter"
      title="Straw man sorter"
      description={
        <>
          Six replies, each to a stated view, and each to be sorted as meeting the view or attacking
          a straw man. A reply meets the view when it answers what was said, with its conditions and
          its &quot;some&quot;. A straw man answers an exaggerated or simplified version. Checking
          marks each one right or not, and says why for the right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: put the view and the view the reply answers side by side. Are they the same?"
      />
    </Figure>
  );
}
