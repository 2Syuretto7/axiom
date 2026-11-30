"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { CASES, DRAFTS, isEven, judge } from "@/lib/viz/definitions";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const yes = (b: boolean) => (b ? "even" : "not even");

function names(cases: Array<{ label: string }>) {
  const ls = cases.map((c) => c.label);
  return ls.length <= 1 ? ls.join("") : `${ls.slice(0, -1).join(", ")} and ${ls.at(-1)}`;
}

/**
 * Try draft definitions of "even" against cases, including a borderline one.
 * A draft that lets in an odd number is too broad; one that leaves out an even
 * number is too narrow.
 */
export function DefinitionTester() {
  const [which, setWhich] = useState(0);
  const [tested, setTested] = useState<boolean[]>(() => CASES.map(() => false));
  const draft = DRAFTS[which];
  const done = CASES.filter((_, i) => tested[i]);
  const { tooBroad, tooNarrow } = judge(draft, done);
  const verdict =
    done.length === 0
      ? "untested"
      : tooBroad.length && tooNarrow.length
        ? "both"
        : tooBroad.length
          ? "too-broad"
          : tooNarrow.length
            ? "too-narrow"
            : done.length === CASES.length
              ? "agrees"
              : "so-far";

  return (
    <Figure
      kind="definition-tester"
      title="Definition tester"
      description={
        <>
          Five draft definitions of even, and six cases to test each on, one of them borderline: the
          number seven written in base five. Testing a case shows what the draft says and whether
          that matches what even really means. A draft that lets in a number that is not even is too
          broad, and one that leaves out an even number is too narrow.
        </>
      }
    >
      <Choice
        label="Draft"
        value={which}
        options={DRAFTS.map((d, i) => ({ value: i, label: String.fromCharCode(65 + i) }))}
        onChange={(i) => {
          setWhich(i);
          setTested(CASES.map(() => false));
        }}
      />
      <p className="mt-3 text-body text-fg" data-testid="draft">
        Draft {String.fromCharCode(65 + which)}: {draft.text}
      </p>
      <ul className="mt-4 border-t border-line" aria-label="Cases">
        {CASES.map((c, i) => {
          const says = draft.says(c);
          const agree = says === isEven(c);
          return (
            <li
              key={c.id}
              data-case={c.id}
              data-agree={tested[i] ? String(agree) : undefined}
              className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-line py-2"
            >
              <span className="text-body text-fg">{c.label}</span>
              {tested[i] ? (
                <span className={cn("text-small", agree ? "text-fg-secondary" : "text-warning")}>
                  The draft says {yes(says)}; it is {yes(isEven(c))}.
                </span>
              ) : (
                <Control
                  label={`Test ${c.label}`}
                  onClick={() => setTested((t) => t.map((v, j) => (j === i ? true : v)))}
                >
                  Test
                </Control>
              )}
            </li>
          );
        })}
      </ul>
      <VizStatus verdict={verdict}>
        {verdict === "untested"
          ? "Test the cases, especially the last one."
          : verdict === "agrees"
            ? "It agrees with even on every case. This draft works."
            : verdict === "so-far"
              ? "It agrees on every case tested so far."
              : [
                  tooBroad.length
                    ? `Too broad: it lets in ${names(tooBroad)}, which ${tooBroad.length === 1 ? "is" : "are"} not even.`
                    : "",
                  tooNarrow.length
                    ? `Too narrow: it leaves out ${names(tooNarrow)}, which ${tooNarrow.length === 1 ? "is" : "are"} even.`
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
      </VizStatus>
      <ControlRow>
        <Control disabled={tested.every(Boolean)} onClick={() => setTested(CASES.map(() => true))}>
          Test them all
        </Control>
      </ControlRow>
    </Figure>
  );
}
