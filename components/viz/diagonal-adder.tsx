"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  PLACES,
  SEQUENCE_LISTS,
  diagonalOf,
  digitsOf,
  range,
  withDiagonalFirst,
  type SequenceList,
} from "@/lib/viz/size";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const MOST_ADDED = 6;
const SUBSCRIPT = "₀₁₂₃₄₅₆₇₈₉";

/**
 * A list of sequences of 0s and 1s, s₁, s₂, s₃ and so on, with its
 * diagonal marked and the diagonal sequence d below, each digit flipped.
 * d differs from every sequence in the list. Putting d at the top of the
 * list moves every sequence down one, and a new d appears that is not in
 * the new list either.
 */
export function DiagonalAdder() {
  const [key, setKey] = useState(SEQUENCE_LISTS[0].key);
  const [added, setAdded] = useState(0);
  const start = SEQUENCE_LISTS.find((l) => l.key === key)!.list;
  let list: SequenceList = start;
  for (let i = 0; i < added; i++) list = withDiagonalFirst(list);
  const d = diagonalOf(list);
  const dDigits = range(1, PLACES).map(d);
  const shown = dDigits.join("");

  const choose = (next: string) => {
    setKey(next);
    setAdded(0);
  };

  const status = `d = ${shown}… differs from s₁ at place 1, from s₂ at place 2, and from every sₙ at place n, so d is not in the list. ${
    added === 0
      ? "Put d at the top of the list and try again."
      : `d has been put at the top ${added === 1 ? "once" : `${added} times`}, and each time the new list has a new diagonal sequence that it leaves out.`
  }`;

  return (
    <Figure
      kind="diagonal-adder"
      title="The sequence the list leaves out"
      description={
        <>
          A list of sequences of 0s and 1s, s one, s two, s three and so on, each made by a rule
          chosen from a list, with the first eight digits of the first eight sequences shown. The
          digit at place n of sequence n is marked: that is the diagonal. Below, the sequence d
          flips each diagonal digit, 0 to 1 and 1 to 0, so it differs from every sequence in the
          list somewhere. Putting d at the top of the list moves every sequence down one place, and
          the new list has a new d.
        </>
      }
    >
      <Choice
        label="Rule for the list"
        options={SEQUENCE_LISTS.map((l) => ({ value: l.key, label: l.label }))}
        value={key}
        onChange={choose}
      />
      <ControlRow>
        <Control
          onClick={() => setAdded((a) => Math.min(a + 1, MOST_ADDED))}
          disabled={added >= MOST_ADDED}
        >
          Put d at the top
        </Control>
        <Control onClick={() => setAdded(0)} disabled={added === 0}>
          Start again
        </Control>
      </ControlRow>
      <div className="mt-4 overflow-x-auto">
        <table
          className="border-collapse font-mono text-small tabular-nums"
          data-testid="sequences"
          data-d={shown}
          data-added={added}
        >
          <caption className="sr-only">
            The first eight sequences of the list, with the diagonal digits marked, and the diagonal
            sequence d below
          </caption>
          <tbody>
            {range(1, PLACES).map((n) => {
              const row = digitsOf(list, n);
              return (
                <tr key={n} data-row={n} data-digits={row.join("")}>
                  <th scope="row" className="h-8 pr-3 text-left font-normal text-fg-faint">
                    {`s${SUBSCRIPT[n]}`}
                  </th>
                  {row.map((digit, k) => (
                    <td
                      key={k}
                      className={cn(
                        "h-8 w-8 text-center",
                        k === n - 1
                          ? "border border-focus bg-active-fill text-active"
                          : "text-fg-secondary",
                      )}
                    >
                      {digit}
                      {k === n - 1 && <span className="sr-only">, on the diagonal</span>}
                    </td>
                  ))}
                  <td className="pl-2 text-fg-faint">…</td>
                </tr>
              );
            })}
            <tr data-row="d">
              <th
                scope="row"
                className="h-9 border-t border-line pr-3 text-left font-normal text-fg"
              >
                d
              </th>
              {dDigits.map((digit, k) => (
                <td key={k} className="h-9 w-8 border-t border-line text-center text-fg">
                  {digit}
                </td>
              ))}
              <td className="border-t border-line pl-2 text-fg-faint">…</td>
            </tr>
          </tbody>
        </table>
      </div>
      <VizStatus verdict={added === 0 ? "start" : "added"}>{status}</VizStatus>
    </Figure>
  );
}
