"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { VizStatus } from "./controls";
import { Figure } from "./figure";

const word = (b: boolean) => (b ? "true" : "false");
const implies = (p: boolean, q: boolean) => !p || q;

type Row = { key: string; label: string; value: (p: boolean, q: boolean) => boolean };

const ROWS: Row[] = [
  { key: "conditional", label: "If P then Q", value: (p, q) => implies(p, q) },
  { key: "converse", label: "If Q then P", value: (p, q) => implies(q, p) },
  { key: "contrapositive", label: "If not Q then not P", value: (p, q) => implies(!q, !p) },
];

const CASES: Array<[boolean, boolean]> = [
  [true, true],
  [true, false],
  [false, true],
  [false, false],
];

/**
 * A promise and its two turnings: "if it rains, the match is cancelled", its
 * converse and its contrapositive. Set the weather and the match, and see
 * which of the three are true. The conditional and its contrapositive agree
 * in every case; the converse does not.
 */
export function ConditionalTable() {
  const [p, setP] = useState(true);
  const [q, setQ] = useState(false);

  const toggle = (name: string, says: string, on: boolean, set: (v: boolean) => void) => (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => set(!on)}
      className={cn(
        "inline-flex min-h-12 items-center justify-between gap-3 rounded-control border px-3 py-2 text-left text-small",
        on ? "border-success text-fg" : "border-line text-fg-secondary",
      )}
    >
      <span>
        <span className="font-mono">{name}</span>: {says}
      </span>
      <span className="font-mono text-mono-label uppercase">{word(on)}</span>
    </button>
  );

  return (
    <Figure
      kind="conditional-table"
      title="Conditional table"
      description={
        <>
          P is &ldquo;it rains&rdquo; and Q is &ldquo;the match is cancelled&rdquo;. Two switches
          set each to true or false. The figure shows whether three statements are then true: if P
          then Q, its converse if Q then P, and its contrapositive if not Q then not P. A table
          below lists all four cases, with the current one highlighted. If P then Q is false only
          when P is true and Q is false. The contrapositive is true and false in exactly the same
          cases; the converse is not.
        </>
      }
    >
      <div className="flex flex-wrap gap-3" role="group" aria-label="Switches">
        {toggle("P", "it rains", p, setP)}
        {toggle("Q", "the match is cancelled", q, setQ)}
      </div>
      <ul className="mt-5 space-y-2" aria-label="Statements">
        {ROWS.map((r) => {
          const on = r.value(p, q);
          return (
            <li
              key={r.key}
              data-statement={r.key}
              data-true={on}
              className={cn(
                "flex items-center justify-between gap-2 border p-2.5 font-mono text-small",
                on ? "border-success bg-success-fill text-fg" : "border-warning text-fg",
              )}
            >
              <span>{r.label}</span>
              <span className="text-mono-label uppercase">{word(on)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full border-collapse font-mono text-small">
          <caption className="sr-only">Every case for P and Q</caption>
          <thead>
            <tr>
              {["P", "Q", "If P, Q", "If Q, P", "If not Q, not P"].map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="border-b border-line px-1.5 py-1.5 text-left font-normal text-fg-faint"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CASES.map(([cp, cq]) => {
              const here = cp === p && cq === q;
              return (
                <tr
                  key={`${cp}${cq}`}
                  aria-current={here ? "true" : undefined}
                  className={here ? "bg-active-fill text-fg" : "text-fg-secondary"}
                >
                  {[cp, cq, ...ROWS.map((r) => r.value(cp, cq))].map((v, i) => (
                    <td key={i} className="border-b border-line px-1.5 py-1.5">
                      {v ? "T" : "F"}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <VizStatus verdict={p && !q ? "broken" : "kept"}>
        {p && !q
          ? "It rains and the match goes ahead: the one case that breaks the promise. The contrapositive is false here too, but the converse is true."
          : `It ${p ? "rains" : "does not rain"} and the match ${q ? "is" : "is not"} cancelled. The promise is kept, and so is its contrapositive; the converse is ${word(implies(q, p))}.`}
      </VizStatus>
    </Figure>
  );
}
