"use client";

import { useState } from "react";
import { DECIMAL_LISTS, DIGITS, diagonalDecimal, range } from "@/lib/viz/size";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const SUBSCRIPT = "₀₁₂₃₄₅₆₇₈₉";

/**
 * Six decimals between 0 and 1, the start of a list, with the digit at place
 * n of the n-th decimal marked. The number y takes 5 at place n, or 4 where
 * that marked digit is 5, so it differs from every decimal in the list, and
 * having no 0s or 9s it has no second decimal that could be in the list
 * instead. Pressing a marked digit changes it, and y follows.
 */
export function DecimalDiagonal() {
  const [key, setKey] = useState(DECIMAL_LISTS[0].key);
  const preset = DECIMAL_LISTS.find((l) => l.key === key)!;
  const [digits, setDigits] = useState(preset.digits);
  const y = diagonalDecimal(digits);
  const fours = range(1, DIGITS).filter((n) => y[n - 1] === 4);
  const asListed = (n: number) => digits[n].join("") === preset.digits[n].join("");
  const edited = !range(0, DIGITS - 1).every(asListed);

  const choose = (next: string) => {
    setKey(next);
    setDigits(DECIMAL_LISTS.find((l) => l.key === next)!.digits);
  };
  const bump = (n: number) =>
    setDigits((rows) =>
      rows.map((row, i) => (i === n ? row.map((d, k) => (k === n ? (d + 1) % 10 : d)) : row)),
    );

  const status = `y = 0.${y.join("")}…: 5 at each place, ${
    fours.length === 0
      ? "since no marked digit is 5"
      : `but 4 at place ${fours.join(", ").replace(/, (\d+)$/, " and $1")}, where the marked digit is 5`
  }. So y differs from x₁ at place 1, from x₂ at place 2, and from every xₙ at place n. It has no 0 or 9, so it has only one decimal, and that decimal is not in the list.`;

  return (
    <Figure
      kind="decimal-diagonal"
      title="The number the list leaves out"
      description={
        <>
          The first six decimals of a list of numbers between 0 and 1, chosen from a few lists, each
          with its first six digits after the point. The digit at place n of the n-th number is
          marked, and pressing a marked digit adds 1 to it, from 9 round to 0. Beside each is the
          number it begins, until a digit is changed. Below, the number y has digit 5 at each place,
          or 4 where the marked digit is 5, so it differs from every number in the list at one place
          at least.
        </>
      }
    >
      <Choice
        label="List"
        options={DECIMAL_LISTS.map((l) => ({ value: l.key, label: l.label }))}
        value={key}
        onChange={choose}
      />
      <div className="mt-4 overflow-x-auto">
        <table
          className="border-collapse font-mono text-small tabular-nums"
          data-testid="decimals"
          data-y={y.join("")}
        >
          <caption className="sr-only">
            The first six numbers of the list, with the marked digits, and the number y below
          </caption>
          <tbody>
            {digits.map((row, n) => (
              <tr key={n} data-row={n + 1}>
                <th scope="row" className="h-11 pr-2 text-left font-normal text-fg-faint">
                  {`x${SUBSCRIPT[n + 1]}`}
                </th>
                <td className="h-11 pr-1 text-fg-secondary">0.</td>
                {row.map((d, k) => (
                  <td key={k} className="h-11 w-6 p-0 text-center text-fg-secondary">
                    {k === n ? (
                      <button
                        type="button"
                        aria-label={`Digit ${n + 1} of x${n + 1}: ${d}`}
                        onClick={() => bump(n)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-focus bg-active-fill text-active"
                      >
                        {d}
                      </button>
                    ) : (
                      d
                    )}
                  </td>
                ))}
                <td className="pl-1 text-fg-faint">…</td>
                <td className="pl-3 whitespace-nowrap text-fg-faint">
                  {asListed(n) ? preset.names[n] : "changed"}
                </td>
              </tr>
            ))}
            <tr data-row="y">
              <th
                scope="row"
                className="h-10 border-t border-line pr-2 text-left font-normal text-fg"
              >
                y
              </th>
              <td className="border-t border-line pr-1 text-fg">0.</td>
              {y.map((d, k) => (
                <td key={k} className="h-10 w-6 border-t border-line text-center text-fg">
                  {d}
                </td>
              ))}
              <td className="border-t border-line pl-1 text-fg-faint">…</td>
              <td className="border-t border-line" />
            </tr>
          </tbody>
        </table>
      </div>
      <VizStatus verdict={edited ? "edited" : key}>{status}</VizStatus>
    </Figure>
  );
}
