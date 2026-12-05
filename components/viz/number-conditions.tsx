"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross, Dashes } from "@/components/ui/icons";
import {
  CONDITIONS,
  NUMBERS,
  UP_TO,
  iffMark,
  promiseMark,
  type Condition,
  type IffMark,
  type PromiseMark,
} from "@/lib/viz/logic";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

type Claim = { key: string; label: string; a: Condition; b: Condition };

/** A list of numbers, "2, 6 and 10", or "none". */
function list(ns: number[]): string {
  if (ns.length === 0) return "none";
  if (ns.length === 1) return String(ns[0]);
  return `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;
}

/** The numbers 1 to 30 in a grid, each with an icon for how it fares, and its fate in its accessible name. */
function Grid<M extends string>({
  marks,
  look,
}: {
  marks: M[];
  look: Record<M, { icon: ReactNode; word: string; className: string }>;
}) {
  return (
    <ul
      className="mt-4 grid grid-cols-6 gap-1.5"
      aria-label="The numbers 1 to 30"
      data-testid="grid"
    >
      {NUMBERS.map((n, i) => {
        const l = look[marks[i]];
        return (
          <li
            key={n}
            data-n={n}
            data-mark={marks[i]}
            aria-label={`${n}: ${l.word}`}
            className={cn(
              "flex h-11 items-center justify-between gap-1 border px-1.5 font-mono text-small",
              l.className,
            )}
          >
            <span>{n}</span>
            <span aria-hidden="true">{l.icon}</span>
          </li>
        );
      })}
    </ul>
  );
}

function Legend<M extends string>({
  look,
}: {
  look: Record<M, { icon: ReactNode; word: string; className: string }>;
}) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small text-fg-secondary">
      {(Object.keys(look) as M[]).map((k) => (
        <li key={k} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true">{look[k].icon}</span>
          {look[k].word}
        </li>
      ))}
    </ul>
  );
}

const PROMISES: Claim[] = [
  { key: "four", label: "4 and even", a: CONDITIONS.multipleOf4, b: CONDITIONS.even },
  { key: "prime", label: "Prime and odd", a: CONDITIONS.prime, b: CONDITIONS.odd },
  { key: "six", label: "6 and 4", a: CONDITIONS.multipleOf6, b: CONDITIONS.multipleOf4 },
  { key: "beyond", label: "Over 30", a: CONDITIONS.over30, b: CONDITIONS.multipleOf7 },
];

const PROMISE_LOOK: Record<PromiseMark, { icon: ReactNode; word: string; className: string }> = {
  kept: {
    icon: <Check />,
    word: "Tested and kept",
    className: "border-focus bg-active-fill text-active",
  },
  broken: { icon: <Cross />, word: "Breaks it", className: "border-warning text-warning" },
  untested: { icon: <Dashes />, word: "Not tested", className: "border-line text-fg-faint" },
};

/**
 * "If n has one property, then it has another", tested on the numbers from
 * 1 to 30. Only a number with the first property tests the promise; one
 * without it keeps the promise vacuously. The conditional is true for every
 * n unless some number has the first property and lacks the second.
 */
export function PromiseGrid() {
  const [which, setWhich] = useState(0);
  const claim = PROMISES[which];
  const marks = NUMBERS.map((n) => promiseMark(claim.a, claim.b, n));
  const broken = NUMBERS.filter((_, i) => marks[i] === "broken");
  const tested = marks.filter((m) => m !== "untested").length;
  const verdict = broken.length > 0 ? "broken" : tested === 0 ? "vacuous" : "kept";

  return (
    <Figure
      kind="promise-grid"
      title="Testing a promise"
      description={
        <>
          A conditional about a whole number n, such as if n is a multiple of 4, then n is even, and
          the numbers from 1 to 30 in a grid. Each number is marked: tested and kept, when it has
          both properties; breaks it, when it has the first property and not the second; or not
          tested, when it lacks the first property, so it cannot break the conditional. The status
          says whether any number breaks it.
        </>
      }
    >
      <Choice
        label="Claim"
        options={PROMISES.map((c, i) => ({ value: i, label: c.label }))}
        value={which}
        onChange={setWhich}
      />
      <p className="mt-4 border border-line p-3 text-body text-fg" data-testid="claim">
        If {claim.a.text}, then {claim.b.text}.
      </p>
      <Grid marks={marks} look={PROMISE_LOOK} />
      <Legend look={PROMISE_LOOK} />
      <VizStatus verdict={verdict}>
        {verdict === "broken"
          ? `${list(broken)} ${broken.length === 1 ? "has" : "have"} the first property and not the second, so the conditional is false for ${broken.length === 1 ? "that number" : "those numbers"}. One is enough to refute "for every n".`
          : verdict === "vacuous"
            ? `No number from 1 to ${UP_TO} makes the antecedent true, so none can break the conditional: it is vacuously true for each of them.`
            : `${tested} numbers test the promise, and every one keeps it. The other ${UP_TO - tested} make the antecedent false, so they keep it without being tested. It is true for every n from 1 to ${UP_TO}.`}
      </VizStatus>
    </Figure>
  );
}

const IFFS: Claim[] = [
  {
    key: "six",
    label: "6, and 2 and 3",
    a: CONDITIONS.multipleOf6,
    b: CONDITIONS.multipleOf2And3,
  },
  { key: "four", label: "Even, and 4", a: CONDITIONS.even, b: CONDITIONS.multipleOf4 },
  { key: "digits", label: "3, and digit sums", a: CONDITIONS.multipleOf3, b: CONDITIONS.digitsTo3 },
  { key: "prime", label: "Prime, and odd", a: CONDITIONS.prime, b: CONDITIONS.odd },
];

const IFF_LOOK: Record<IffMark, { icon: ReactNode; word: string; className: string }> = {
  both: {
    icon: <Check />,
    word: "Both true",
    className: "border-focus bg-active-fill text-active",
  },
  neither: { icon: <Dashes />, word: "Both false", className: "border-line text-fg-faint" },
  left: { icon: <Cross />, word: "Left only", className: "border-warning text-warning" },
  right: { icon: <Cross />, word: "Right only", className: "border-warning text-warning" },
};

/**
 * "A if and only if B", tested on the numbers from 1 to 30. A number that
 * makes both sides true or both false agrees with it. One that makes the
 * left side true and the right false breaks "if A, then B"; one that does
 * the opposite breaks "if B, then A".
 */
export function IffGrid() {
  const [which, setWhich] = useState(0);
  const claim = IFFS[which];
  const marks = NUMBERS.map((n) => iffMark(claim.a, claim.b, n));
  const left = NUMBERS.filter((_, i) => marks[i] === "left");
  const right = NUMBERS.filter((_, i) => marks[i] === "right");
  const verdict =
    left.length && right.length
      ? "both-broken"
      : left.length || right.length
        ? "one-broken"
        : "holds";

  const broken = (ns: number[], from: Condition, to: Condition) =>
    `${list(ns)} ${ns.length === 1 ? "breaks" : "break"} "if ${from.text}, then ${to.text}"`;

  return (
    <Figure
      kind="iff-grid"
      title="Both directions"
      description={
        <>
          A biconditional about a whole number n, such as n is a multiple of 6 if and only if n is a
          multiple of 2 and of 3, and the numbers from 1 to 30 in a grid. Each number is marked:
          both sides true; both false; left only, which breaks the direction from left to right; or
          right only, which breaks the direction from right to left. The status says which
          directions hold.
        </>
      }
    >
      <Choice
        label="Claim"
        options={IFFS.map((c, i) => ({ value: i, label: c.label }))}
        value={which}
        onChange={setWhich}
      />
      <p className="mt-4 border border-line p-3 text-body text-fg" data-testid="claim">
        {claim.a.text[0].toUpperCase() + claim.a.text.slice(1)} if and only if {claim.b.text}.
      </p>
      <Grid marks={marks} look={IFF_LOOK} />
      <Legend look={IFF_LOOK} />
      <VizStatus verdict={verdict}>
        {verdict === "holds"
          ? `Every number from 1 to ${UP_TO} makes both sides true or both false, so both directions hold for all of them.`
          : [
              left.length ? `${broken(left, claim.a, claim.b)}.` : "",
              right.length ? `${broken(right, claim.b, claim.a)}.` : "",
              verdict === "one-broken"
                ? "The other direction holds, so the biconditional is half true and therefore false."
                : "Both directions fail.",
            ]
              .filter(Boolean)
              .join(" ")}
      </VizStatus>
    </Figure>
  );
}
