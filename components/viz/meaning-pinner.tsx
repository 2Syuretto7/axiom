"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

type Reading = { said: string; true: boolean };

type Argument = {
  key: string;
  label: string;
  word: string;
  meanings: [string, string];
  /** Each premise, read with the first meaning and with the second. */
  premises: Array<{ text: string; read: [Reading, Reading] }>;
  conclusion: string;
};

const ARGUMENTS: Argument[] = [
  {
    key: "hamburger",
    label: "Hamburger",
    word: "nothing",
    meanings: ["no thing", "an empty plate"],
    premises: [
      {
        text: "Nothing is better than a good life.",
        read: [
          { said: "There is no thing better than a good life.", true: true },
          { said: "An empty plate is better than a good life.", true: false },
        ],
      },
      {
        text: "A hamburger is better than nothing.",
        read: [
          { said: "There is no thing a hamburger is better than.", true: false },
          { said: "A hamburger is better than an empty plate.", true: true },
        ],
      },
    ],
    conclusion: "So a hamburger is better than a good life.",
  },
  {
    key: "odd",
    label: "Odd",
    word: "odd",
    meanings: ["strange", "not a multiple of 2"],
    premises: [
      {
        text: "An odd thing is out of the ordinary.",
        read: [
          { said: "A strange thing is out of the ordinary.", true: true },
          {
            said: "A number that is not a multiple of 2 is out of the ordinary.",
            true: false,
          },
        ],
      },
      {
        text: "Seven is odd.",
        read: [
          { said: "Seven is strange.", true: false },
          { said: "Seven is not a multiple of 2.", true: true },
        ],
      },
    ],
    conclusion: "So seven is out of the ordinary.",
  },
  {
    key: "feather",
    label: "Feather",
    word: "light",
    meanings: ["not heavy", "pale"],
    premises: [
      {
        text: "A crow's feather is light.",
        read: [
          { said: "A crow's feather is not heavy.", true: true },
          { said: "A crow's feather is pale.", true: false },
        ],
      },
      {
        text: "Whatever is light is not dark.",
        read: [
          { said: "Whatever is not heavy is not dark.", true: false },
          { said: "Whatever is pale is not dark.", true: true },
        ],
      },
    ],
    conclusion: "So a crow's feather is not dark.",
  },
];

/**
 * An argument that equivocates, with each premise read in one meaning or the
 * other. Held to one meaning, some premise is false. Both premises come out
 * true only when the meaning shifts between them, and then the shared word is
 * no longer shared.
 */
export function MeaningPinner() {
  const [key, setKey] = useState(ARGUMENTS[0].key);
  const [pick, setPick] = useState<[0 | 1, 0 | 1]>([0, 0]);
  const arg = ARGUMENTS.find((a) => a.key === key)!;
  const reads = arg.premises.map((p, i) => p.read[pick[i]]);
  const same = pick[0] === pick[1];
  const falseOnes = reads.flatMap((r, i) => (r.true ? [] : [i + 1]));
  const verdict = same ? "fixed-false" : falseOnes.length === 0 ? "shift" : "both-false";

  return (
    <Figure
      kind="meaning-pinner"
      title="Meaning pinner"
      description={
        <>
          An argument whose premises share a word with two meanings. For each premise you choose
          which meaning to read the word in, and the premise is rewritten with that meaning and
          marked true or false. With one meaning held in both premises, one of them is false. Both
          are true only when the meaning shifts between them, and then the argument has no shared
          term, so it is not valid.
        </>
      }
    >
      <Choice
        label="Argument"
        value={key}
        options={ARGUMENTS.map((a) => ({ value: a.key, label: a.label }))}
        onChange={(k) => {
          setKey(k);
          setPick([0, 0]);
        }}
      />
      <ol className="mt-5 space-y-4" data-testid="premises">
        {arg.premises.map((p, i) => (
          <li
            key={`${arg.key}-${i}`}
            data-premise={i + 1}
            data-true={String(reads[i].true)}
            className="border-t border-line pt-3"
          >
            <p className="text-body text-fg">
              Premise {i + 1}: {p.text}
            </p>
            <div className="mt-2">
              <Choice
                label={`Premise ${i + 1} reads "${arg.word}" as`}
                value={pick[i]}
                options={arg.meanings.map((m, j) => ({ value: j as 0 | 1, label: m }))}
                onChange={(j) => setPick((ps) => (i === 0 ? [j, ps[1]] : [ps[0], j]))}
              />
            </div>
            <p className={cn("mt-2 text-small", reads[i].true ? "text-success" : "text-warning")}>
              {reads[i].said} {reads[i].true ? "True." : "False."}
            </p>
          </li>
        ))}
        <li className="border-t border-line pt-3 text-body text-fg">{arg.conclusion}</li>
      </ol>
      <VizStatus verdict={verdict}>
        {same
          ? `With "${arg.word}" meaning ${arg.meanings[pick[0]]} in both premises, premise ${falseOnes.join(" and ")} is false. The argument is valid, and unsound.`
          : falseOnes.length === 0
            ? `Both premises are true, but only because "${arg.word}" means ${arg.meanings[pick[0]]} in one and ${arg.meanings[pick[1]]} in the other. Written out, the premises share no term, so the argument is not valid.`
            : `With the meanings this way round, both premises are false.`}
      </VizStatus>
    </Figure>
  );
}
