"use client";

import { Figure } from "./figure";
import { Sorter, type SortCard } from "./sorter";

type Bin = "thesis" | "argument" | "objection" | "reply";

const BINS: Array<{ key: Bin; label: string }> = [
  { key: "thesis", label: "Thesis" },
  { key: "argument", label: "Argument" },
  { key: "objection", label: "Objection" },
  { key: "reply", label: "Reply" },
];

const CARDS: SortCard<Bin>[] = [
  {
    text: "In what follows I defend the view that we may rely on intuitions about cases in philosophy.",
    answer: "thesis",
    why: '"I defend the view" announces the claim the passage argues for.',
  },
  {
    text: "Every argument must start from premises that we accept because, on reflection, they seem true.",
    answer: "argument",
    why: "It is a premise offered in support of the thesis.",
  },
  {
    text: "Intuitions about cases are seemings of just this kind, so they are no worse as starting points than any other premise.",
    answer: "argument",
    why: 'It completes the argument, with "so" marking its conclusion.',
  },
  {
    text: "Critics point out that verdicts about the same case can shift with the way it is worded.",
    answer: "objection",
    why: '"Critics point out" gives a voice the author is about to answer.',
  },
  {
    text: "But that shows only that some intuitions are unreliable, and we can test for it by describing each case in several ways.",
    answer: "reply",
    why: '"But" turns to the author\'s answer to the objection.',
  },
  {
    text: "It may also be said that science, not intuition, should settle every question.",
    answer: "objection",
    why: '"It may be said" introduces another view the author rejects.',
  },
  {
    text: "Yet that claim is not itself something science could settle, so it rests on the kind of seeming it rejects.",
    answer: "reply",
    why: '"Yet" answers the second objection.',
  },
];

/** Sort the sentences of a passage by the move each one makes. */
export function TextRoleSorter() {
  return (
    <Figure
      kind="text-role-sorter"
      title="Text role sorter"
      description={
        <>
          Seven sentences of a short passage by an imagined author, in order, each to be sorted by
          the move it makes: the thesis, an argument for it, an objection to it, or a reply to an
          objection. Signposts such as &quot;I defend&quot;, &quot;critics point out&quot; and
          &quot;but&quot; mark the moves. Checking marks each one right or not, and says why for the
          right ones.
        </>
      }
    >
      <Sorter
        bins={BINS}
        cards={CARDS}
        retry="Look again: whose voice is this, and which signpost marks the move?"
      />
    </Figure>
  );
}
