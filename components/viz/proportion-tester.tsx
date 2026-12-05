"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { show, type Frac } from "@/lib/viz/fractions";
import { kindOf, table, type Kind } from "@/lib/viz/rationals";
import { Choice, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type Relation = "pens" | "workers" | "taxi";

const XS = [1, 2, 3, 4, 6] as const;

const RELATIONS: Record<
  Relation,
  { label: string; x: string; y: string; rule: (x: number) => Frac; says: Record<Kind, string> }
> = {
  pens: {
    label: "Pens and cost",
    x: "Pens",
    y: "Cost (₹)",
    rule: (x) => ({ n: 14 * x, d: 1 }),
    says: {
      direct: "the cost is in direct proportion to the number of pens, at ₹14 a pen.",
      inverse: "",
      neither: "",
    },
  },
  workers: {
    label: "Workers and days",
    x: "Workers",
    y: "Days",
    rule: (x) => ({ n: 24, d: x }),
    says: {
      direct: "",
      inverse:
        "the days are in inverse proportion to the workers: the work is always 24 worker-days.",
      neither: "",
    },
  },
  taxi: {
    label: "Taxi fare",
    x: "Km",
    y: "Fare (₹)",
    rule: (x) => ({ n: 50 + 20 * x, d: 1 }),
    says: {
      direct: "",
      inverse: "",
      neither:
        "the fare is in neither kind of proportion to the distance, because the ₹50 to start is paid however far you go.",
    },
  },
};

/**
 * Three relationships as tables, each with y ÷ x and x × y worked out for
 * every row. Direct proportion keeps y ÷ x the same, inverse proportion
 * keeps x × y the same, and a taxi fare with a fixed charge keeps neither.
 */
export function ProportionTester() {
  const [relation, setRelation] = useState<Relation>("pens");
  const r = RELATIONS[relation];
  const rows = table(r.rule, XS);
  const kind = kindOf(rows);
  const steady = (column: "perX" | "timesX") =>
    (kind === "direct" && column === "perX") || (kind === "inverse" && column === "timesX");

  return (
    <Figure
      kind="proportion-tester"
      title="Proportion tester"
      description={
        <>
          A table of one relationship at five values of x, with columns for y, y divided by x, and x
          times y. When y divided by x is the same in every row the relationship is direct
          proportion; when x times y is the same it is inverse proportion; when neither is, it is
          neither. The column that stays the same is marked under its heading.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Relationship"
          options={(Object.keys(RELATIONS) as Relation[]).map((k) => ({
            value: k,
            label: RELATIONS[k].label,
          }))}
          value={relation}
          onChange={setRelation}
        />
      </ControlRow>
      <table
        className="mt-5 w-full table-fixed border-collapse text-right font-mono text-small tabular-nums"
        data-testid="table"
      >
        <thead>
          <tr className="text-fg-secondary">
            <th scope="col" className="border-b border-line py-1 pr-2 font-normal">
              {r.x}
            </th>
            <th scope="col" className="border-b border-line py-1 pr-2 font-normal">
              {r.y}
            </th>
            {(["perX", "timesX"] as const).map((column) => (
              <th
                key={column}
                scope="col"
                className={cn(
                  "border-b border-line py-1 pr-2 font-normal",
                  steady(column) && "text-fg",
                )}
                data-steady={steady(column) ? "" : undefined}
              >
                {column === "perX" ? "y ÷ x" : "x × y"}
                {steady(column) ? <span className="block">Same</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.x} className="border-b border-line text-fg">
              <td className="py-1 pr-2">{row.x}</td>
              <td className="py-1 pr-2">{show(row.y)}</td>
              <td className={cn("py-1 pr-2", !steady("perX") && "text-fg-secondary")}>
                {show(row.perX)}
              </td>
              <td className={cn("py-1 pr-2", !steady("timesX") && "text-fg-secondary")}>
                {show(row.timesX)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <VizStatus verdict={kind}>
        {kind === "direct" ? (
          <>
            <span className="font-mono">y ÷ x</span> is{" "}
            <span className="font-mono">{show(rows[0].perX)}</span> in every row, so {r.says.direct}
          </>
        ) : kind === "inverse" ? (
          <>
            <span className="font-mono">x × y</span> is{" "}
            <span className="font-mono">{show(rows[0].timesX)}</span> in every row, so{" "}
            {r.says.inverse}
          </>
        ) : (
          <>
            Neither <span className="font-mono">y ÷ x</span> nor{" "}
            <span className="font-mono">x × y</span> stays the same, so {r.says.neither}
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
