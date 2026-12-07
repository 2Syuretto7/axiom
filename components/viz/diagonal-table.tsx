"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { CLUB, START_LISTS, listOf, outsiders, roster, type Lists } from "@/lib/viz/sets";
import { VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * Four club members, each with a list of members, as a table of ticks that
 * can be changed. The outsiders, the members not on their own list, form a
 * new list. It disagrees with each member's list about that member, on the
 * diagonal, so it is never one of the four lists.
 */
export function DiagonalTable() {
  const [lists, setLists] = useState<Lists>(START_LISTS);
  const d = outsiders(lists);

  const toggle = (m: number, k: number) =>
    setLists((ls) =>
      ls.map((row, i) => row.map((on, j) => (i === m - 1 && j === k - 1 ? !on : on))),
    );

  const status = `The outsiders are ${roster(d)}. That list disagrees with ${CLUB.map(
    (m) => `member ${m}'s list about ${m}`,
  ).join(", ")}, so it is none of the four lists.`;

  return (
    <Figure
      kind="diagonal-table"
      title="The outsider list"
      description={
        <>
          Four club members, numbered 1 to 4, each with a list of some of the members. Row m of the
          table is member m&apos;s list: a tick in column k means k is on it, and each cell can be
          pressed to change it. The cells on the diagonal ask whether each member is on their own
          list. The members who are not, the outsiders, form the last row. It is the diagonal with
          every answer flipped, so it disagrees with every row on the diagonal and is never one of
          the four lists.
        </>
      }
    >
      <table className="border-collapse font-mono text-small" data-testid="table">
        <caption className="sr-only">
          The lists: a row for each member, a column for each member who might be on the list
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="h-10 border-b border-line px-2 text-left font-normal text-fg-faint"
            >
              List of
            </th>
            {CLUB.map((k) => (
              <th
                key={k}
                scope="col"
                className="h-10 w-11 border-b border-line text-center font-normal text-fg-faint"
              >
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CLUB.map((m) => (
            <tr key={m} data-row={m} data-list={listOf(lists, m).join(",")}>
              <th
                scope="row"
                className="h-11 border-b border-line px-2 text-left font-normal text-fg-secondary"
              >
                {m}
              </th>
              {CLUB.map((k) => {
                const on = lists[m - 1][k - 1];
                const diagonal = m === k;
                return (
                  <td key={k} className="h-11 w-11 p-0.5 text-center">
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`${k} on member ${m}'s list: ${on ? "yes" : "no"}`}
                      onClick={() => toggle(m, k)}
                      data-cell={`${m}-${k}`}
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-control border",
                        diagonal ? "border-focus" : "border-line",
                        on ? "bg-active-fill text-active" : "bg-canvas text-fg-faint",
                      )}
                    >
                      {on ? "yes" : "no"}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
          <tr data-testid="outsiders" data-list={d.join(",")}>
            <th scope="row" className="h-11 px-2 text-left font-normal text-fg">
              Outsiders
            </th>
            {CLUB.map((k) => {
              const on = d.includes(k);
              return (
                <td
                  key={k}
                  data-outsider={on ? "true" : "false"}
                  className={cn(
                    "h-11 w-11 border-t border-focus text-center",
                    on ? "text-active" : "text-fg-faint",
                  )}
                >
                  {on ? "yes" : "no"}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
      <VizStatus verdict="missed">{status}</VizStatus>
    </Figure>
  );
}
