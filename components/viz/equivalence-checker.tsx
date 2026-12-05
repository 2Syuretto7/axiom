"use client";

import { useState } from "react";
import { Cross } from "@/components/ui/icons";
import { compare } from "@/lib/viz/logic";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";
import { LogicTable, type RowNote } from "./logic-table";

const PAIRS = [
  { name: "Conditional", left: "P -> Q", right: "~P | Q" },
  { name: "Converse", left: "P -> Q", right: "Q -> P" },
  { name: "Distributive", left: "P | (Q & R)", right: "(P | Q) & (P | R)" },
  { name: "Not both", left: "~(P & Q)", right: "~P & ~Q" },
];

const rowList = (ns: number[]) =>
  ns.length === 1 ? `row ${ns[0]}` : `rows ${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * Two sentences side by side in one table. They are equivalent when they
 * agree in every row; a single row where they differ shows that they are
 * not, and the row is marked.
 */
export function EquivalenceChecker() {
  const [which, setWhich] = useState(0);
  const pair = PAIRS[which];
  const c = compare(pair.left, pair.right);
  const rows = c.left.values.length;
  const notes: RowNote[] = c.left.values.map((_, i) =>
    c.differ.includes(i) ? { word: "They differ", icon: <Cross />, tone: "warning" } : null,
  );
  const differ = c.differ.map((i) => i + 1);

  return (
    <Figure
      kind="equivalence-checker"
      title="Same in every row?"
      description={
        <>
          Two sentences and one truth table with a column for each. The sentences are equivalent
          when they have the same truth value in every row. Rows where they differ are marked. The
          status says whether the pair is equivalent, and if not, in which rows they differ.
        </>
      }
    >
      <Choice
        label="Pair"
        options={PAIRS.map((p, i) => ({ value: i, label: p.name }))}
        value={which}
        onChange={setWhich}
      />
      <p className="mt-4 border border-line p-3 font-mono text-small text-fg" data-testid="pair">
        {c.left.label} and {c.right.label}
      </p>
      <LogicTable
        caption={`Truth table for ${c.left.label} and ${c.right.label}`}
        columns={[...c.base, { ...c.left, strong: true }, { ...c.right, strong: true }]}
        notes={notes}
      />
      <VizStatus verdict={differ.length === 0 ? "equivalent" : "different"}>
        {differ.length === 0
          ? `Equivalent: the two agree in all ${rows} rows.`
          : `Not equivalent: they differ in ${rowList(differ)}, and one row would be enough to show it.`}
      </VizStatus>
    </Figure>
  );
}
