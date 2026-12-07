"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { Check, Cross } from "@/components/ui/icons";
import { PROPERTY_RELATIONS, PROPERTY_SET, properties } from "@/lib/viz/relations";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A relation on {1, ..., 5}, chosen from a list, drawn as a grid, with the
 * three properties checked: each one that holds says so, and each that
 * fails names the counterexample that breaks it.
 */
export function PropertyChecker() {
  const [key, setKey] = useState(PROPERTY_RELATIONS[0].key);
  const rel = PROPERTY_RELATIONS.find((r) => r.key === key)!;
  const v = properties(PROPERTY_SET, rel.holds);
  const R = (a: number, b: number) => `${a} R ${b}`;

  const rows = [
    {
      name: "Reflexive",
      holds: v.reflexive.holds,
      why: v.reflexive.holds
        ? "every member is related to itself"
        : `not ${R(v.reflexive.witness!, v.reflexive.witness!)}`,
    },
    {
      name: "Symmetric",
      holds: v.symmetric.holds,
      why: v.symmetric.holds
        ? "every pair comes with its reverse"
        : `${R(...v.symmetric.witness!)}, but not ${R(v.symmetric.witness![1], v.symmetric.witness![0])}`,
    },
    {
      name: "Transitive",
      holds: v.transitive.holds,
      why: v.transitive.holds
        ? "every chain of two pairs has its short cut"
        : `${R(v.transitive.witness![0], v.transitive.witness![1])} and ${R(v.transitive.witness![1], v.transitive.witness![2])}, but not ${R(v.transitive.witness![0], v.transitive.witness![2])}`,
    },
  ];
  const has = rows.filter((r) => r.holds).map((r) => r.name.toLowerCase());
  const all = has.length === 3;
  const status = all
    ? `${rel.label} is reflexive, symmetric and transitive on {1, …, 5}: an equivalence relation.`
    : has.length === 0
      ? `${rel.label} has none of the three properties on {1, …, 5}.`
      : `${rel.label} is ${has.join(" and ")} on {1, …, 5}, but not ${rows
          .filter((r) => !r.holds)
          .map((r) => r.name.toLowerCase())
          .join(" or ")}.`;

  return (
    <Figure
      kind="property-checker"
      title="Checking the three properties"
      description={
        <>
          A relation on the set 1 to 5, chosen from a list, drawn as a grid with a row for each
          first entry a and a column for each second entry b, each cell saying yes if a is related
          to b. Below the grid each of the three properties is checked. Reflexive needs the whole
          diagonal; symmetric needs the grid to match its reflection in the diagonal; transitive
          needs every two pairs that chain together to have the short cut too. Each property that
          fails is shown with a counterexample.
        </>
      }
    >
      <Choice
        label="Relation"
        options={PROPERTY_RELATIONS.map((r) => ({ value: r.key, label: r.label }))}
        value={key}
        onChange={setKey}
      />
      <table className="mt-4 border-collapse font-mono text-small" data-testid="grid">
        <caption className="sr-only">
          {`The relation ${rel.label} on 1 to 5: a row for each a, a column for each b`}
        </caption>
        <thead>
          <tr>
            <th
              scope="col"
              className="h-9 border-b border-line px-2 text-left font-normal text-fg-faint"
            >
              a \ b
            </th>
            {PROPERTY_SET.map((b) => (
              <th
                key={b}
                scope="col"
                className="h-9 w-10 border-b border-line text-center font-normal text-fg-faint"
              >
                {b}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PROPERTY_SET.map((a) => (
            <tr key={a}>
              <th
                scope="row"
                className="h-9 border-b border-line px-2 text-left font-normal text-fg-secondary"
              >
                {a}
              </th>
              {PROPERTY_SET.map((b) => {
                const on = rel.holds(a, b);
                return (
                  <td
                    key={b}
                    data-a={a}
                    data-b={b}
                    data-in={on ? "yes" : "no"}
                    className={cn(
                      "h-9 w-10 border text-center text-mono-label",
                      a === b ? "border-focus" : "border-line",
                      on ? "bg-active-fill text-active" : "text-fg-faint",
                    )}
                  >
                    {on ? "yes" : "no"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul
        className="mt-4 grid gap-1.5 text-small"
        data-testid="verdicts"
        data-reflexive={String(v.reflexive.holds)}
        data-symmetric={String(v.symmetric.holds)}
        data-transitive={String(v.transitive.holds)}
      >
        {rows.map((r) => (
          <li key={r.name} className="flex items-start gap-2" data-holds={String(r.holds)}>
            <span
              aria-hidden="true"
              className={cn("mt-1 inline-flex", r.holds ? "text-fg" : "text-warning")}
            >
              {r.holds ? <Check width={12} height={12} /> : <Cross width={12} height={12} />}
            </span>
            <span className="text-fg">
              {r.name}: {r.holds ? "yes" : "no"}
              <span className="text-fg-secondary">, {r.why}</span>
            </span>
          </li>
        ))}
      </ul>
      <VizStatus verdict={key}>{status}</VizStatus>
    </Figure>
  );
}
