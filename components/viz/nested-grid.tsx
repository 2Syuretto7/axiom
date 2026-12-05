"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check } from "@/components/ui/icons";
import { GRID_VALUES, PREFIXES, RELATIONS, readGrid, type Prefix } from "@/lib/viz/quantifiers";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const list = (ns: number[]) =>
  ns.length === 1 ? String(ns[0]) : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * A predicate of two places on the numbers 1 to 5, as a grid with a row for
 * each x and a column for each y, and a statement with two quantifiers read
 * off it. "For every x some y" needs a mark in every row; "some y for every
 * x" needs one column marked all the way down. Swapping the order of the
 * quantifiers changes which lines of the grid matter.
 */
export function NestedGrid() {
  const [which, setWhich] = useState(2);
  const [prefix, setPrefix] = useState<Prefix>("AxEy");
  const r = RELATIONS[which];
  const read = readGrid(r, prefix);
  const label = PREFIXES.find((p) => p.key === prefix)!.label;
  const lineOf = (x: number, y: number) => (read.line === "row" ? x : y);
  const name = read.line === "row" ? "x" : "y";

  let status: string;
  if (prefix === "AxEy" || prefix === "AyEx") {
    const each = prefix === "AxEy" ? "row" : "column";
    status = read.truth
      ? `Every ${each} has a mark, so every ${name} has a partner that works: true.`
      : `The ${each} for ${name} = ${list(read.failing)} has no mark, so no partner works there: false.`;
  } else {
    const whole = prefix === "EyAx" ? "column" : "row";
    const other = name === "y" ? "x" : "y";
    status = read.truth
      ? `The ${whole} for ${name} = ${list(read.full)} is marked all the way, so one ${name} works for every ${other}: true.`
      : `No ${whole} is marked all the way, so no single ${name} works for every ${other}: false.`;
  }

  return (
    <Figure
      kind="nested-grid"
      title="The order of two quantifiers"
      description={
        <>
          A predicate of two places on the whole numbers from 1 to 5, such as x + y = 6, drawn as a
          grid with a row for each x and a column for each y, and a mark where it is true. A
          statement with two quantifiers is read off the grid: for every x there is a y needs a mark
          in every row, and there is a y for every x needs one column marked all the way down. The
          lines that settle it are shaded, and the status gives its truth.
        </>
      }
    >
      <Choice
        label="Predicate"
        options={RELATIONS.map((x, i) => ({ value: i, label: x.label }))}
        value={which}
        onChange={setWhich}
      />
      <div className="mt-3">
        <Choice
          label="Quantifiers"
          options={PREFIXES.map((p) => ({ value: p.key, label: p.label }))}
          value={prefix}
          onChange={setPrefix}
        />
      </div>
      <p className="mt-4 border border-line p-3 font-mono text-small text-fg" data-testid="claim">
        {label} ({r.label})
      </p>
      <div className="mt-4 overflow-x-auto" data-testid="grid">
        <table className="border-collapse font-mono text-small">
          <caption className="sr-only">
            {`The predicate ${r.label} for x and y from 1 to 5: a row for each x, a column for each y`}
          </caption>
          <thead>
            <tr>
              <th
                scope="col"
                className="h-11 w-12 border-b border-line px-2 text-left font-normal text-fg-faint"
              >
                x \ y
              </th>
              {GRID_VALUES.map((y) => (
                <th
                  key={y}
                  scope="col"
                  className="h-11 w-11 border-b border-line text-center font-normal text-fg-faint"
                >
                  {y}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRID_VALUES.map((x) => (
              <tr key={x}>
                <th
                  scope="row"
                  className="h-11 border-b border-line px-2 text-left font-normal text-fg-faint"
                >
                  {x}
                </th>
                {GRID_VALUES.map((y) => {
                  const on = r.holds(x, y);
                  const line = lineOf(x, y);
                  const hl = read.full.includes(line)
                    ? "witness"
                    : read.failing.includes(line)
                      ? "fail"
                      : undefined;
                  return (
                    <td
                      key={y}
                      data-x={x}
                      data-y={y}
                      data-r={on ? "true" : "false"}
                      data-hl={hl}
                      aria-label={`x = ${x}, y = ${y}: ${on ? "true" : "false"}`}
                      className={cn(
                        "h-11 w-11 border border-line text-center",
                        on ? "text-fg" : "text-fg-faint",
                        hl === "witness" && "bg-active-fill text-active",
                        hl === "fail" && "border-warning",
                      )}
                    >
                      {on ? (
                        <span className="inline-flex" aria-hidden="true">
                          <Check />
                        </span>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <VizStatus verdict={read.truth ? "true" : "false"}>{status}</VizStatus>
    </Figure>
  );
}
