"use client";

import { useState } from "react";
import { LETTERS, columns, roster } from "@/lib/viz/sets";
import { Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const show = (s: string[]) => roster(s);

/**
 * Every subset of a set of up to four letters, in two columns: the subsets
 * without the newest letter, which are the subsets of the set before it,
 * and the same subsets with the newest letter added. Each letter added
 * doubles the count.
 */
export function SubsetList() {
  const [n, setN] = useState(3);
  const set = LETTERS.slice(0, n) as unknown as string[];
  const cols = columns(n);
  const count = cols.without.length + cols.with.length;
  const before = LETTERS.slice(0, Math.max(0, n - 1)) as unknown as string[];

  const status =
    n === 0
      ? "The empty set has one subset, itself: 2⁰ = 1."
      : `${roster(set)} has ${count} subsets: the ${cols.without.length} subsets of ${roster(before)}, and each of them with ${cols.newest} added. One more member doubles the count, so it is 2${superscript(n)} = ${count}.`;

  return (
    <Figure
      kind="subset-list"
      title="Every subset, in two columns"
      description={
        <>
          A set of up to four letters, with every one of its subsets listed. The subsets are split
          into two columns: those without the newest letter, which are exactly the subsets of the
          smaller set, and the same subsets with the newest letter added. Each letter added doubles
          the number of subsets.
        </>
      }
    >
      <Stepper label="Members" value={n} min={0} max={4} onChange={setN} />
      <p className="mt-4 font-mono text-small text-fg">The set: {roster(set)}</p>
      <div
        className="mt-4 grid grid-cols-2 gap-4"
        data-testid="subsets"
        data-count={count}
        data-without={cols.without.length}
      >
        <div>
          <p className="font-mono text-mono-label uppercase text-fg-faint">
            {cols.newest ? `Without ${cols.newest}` : "Subsets"}
          </p>
          <ul className="mt-2 grid gap-1 font-mono text-small text-fg">
            {cols.without.map((s) => (
              <li key={s.join()} data-column="without">
                {show(s)}
              </li>
            ))}
          </ul>
        </div>
        {cols.newest ? (
          <div>
            <p className="font-mono text-mono-label uppercase text-fg-faint">With {cols.newest}</p>
            <ul className="mt-2 grid gap-1 font-mono text-small text-active">
              {cols.with.map((s) => (
                <li key={s.join()} data-column="with">
                  {show(s)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <VizStatus verdict={n === 0 ? "empty" : "doubled"}>{status}</VizStatus>
    </Figure>
  );
}

function superscript(n: number): string {
  return String(n)
    .split("")
    .map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])
    .join("");
}
