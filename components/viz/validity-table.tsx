"use client";

import { useState } from "react";
import { Check, Cross } from "@/components/ui/icons";
import { argumentTable } from "@/lib/viz/logic";
import { Choice, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";
import { LogicTable, type RowNote } from "./logic-table";

const ARGUMENTS = [
  { name: "Denying the consequent", premises: ["P -> Q", "~Q"], conclusion: "~P" },
  { name: "Affirming the consequent", premises: ["P -> Q", "Q"], conclusion: "P" },
  { name: "A chain", premises: ["P -> Q", "Q -> R"], conclusion: "P -> R" },
  { name: "Or, so not", premises: ["P | Q", "P"], conclusion: "~Q" },
];

type Show = "all" | "premises";

const rowList = (ns: number[]) =>
  ns.length === 1 ? `row ${ns[0]}` : `rows ${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * The truth-table test of an argument: one column for each premise and one
 * for the conclusion. Rows with every premise true are marked; any of them
 * with a false conclusion is a counterexample. Hiding the other rows shows
 * that they never matter.
 */
export function ValidityTable() {
  const [which, setWhich] = useState(0);
  const [show, setShow] = useState<Show>("all");
  const arg = ARGUMENTS[which];
  const t = argumentTable(arg.premises, arg.conclusion);
  const counter = t.marks.flatMap((m, i) => (m === "counterexample" ? [i + 1] : []));
  const safe = t.marks.flatMap((m, i) => (m === "premises" ? [i + 1] : []));
  const notes: RowNote[] = t.marks.map((m) =>
    m === "counterexample"
      ? { word: "Counterexample", icon: <Cross />, tone: "warning" }
      : m === "premises"
        ? { word: "Premises true", icon: <Check />, tone: "active" }
        : null,
  );

  return (
    <Figure
      kind="validity-table"
      title="The table test"
      description={
        <>
          An argument written with letters, and its truth table, with a column for each premise and
          one for the conclusion. Rows where every premise is true are marked; a row where every
          premise is true and the conclusion false is marked as a counterexample. The rows can be
          narrowed to those where every premise is true, the only ones that matter. The status gives
          the verdict, valid or invalid, and the row that shows it.
        </>
      }
    >
      <Choice
        label="Argument"
        options={ARGUMENTS.map((a, i) => ({ value: i, label: a.name }))}
        value={which}
        onChange={(i) => setWhich(i)}
      />
      <div className="mt-4 border border-line p-3 font-mono text-small" data-testid="argument">
        <ol className="list-decimal space-y-1 pl-6">
          {t.premises.map((p) => (
            <li key={p.label}>{p.label}</li>
          ))}
        </ol>
        <p className="mt-2 border-t border-fg-faint pt-2">So: {t.conclusion.label}</p>
      </div>
      <ControlRow>
        <Choice
          label="Rows"
          options={[
            { value: "all" as Show, label: "Every row" },
            { value: "premises" as Show, label: "Premises true" },
          ]}
          value={show}
          onChange={setShow}
        />
      </ControlRow>
      <LogicTable
        caption={`Truth table for the argument ${arg.name.toLowerCase()}`}
        columns={[
          ...t.base,
          ...t.premises,
          { ...t.conclusion, label: `So ${t.conclusion.label}`, strong: true },
        ]}
        notes={notes}
        hidden={show === "premises" ? t.marks.map((m) => m === "other") : undefined}
      />
      <VizStatus verdict={t.valid ? "valid" : "invalid"}>
        {t.valid
          ? `Valid. Every premise is true in ${rowList(safe)}, and the conclusion is true there too, so no row is a counterexample.`
          : `Invalid. In ${rowList(counter)} every premise is true and the conclusion is false: ${counter.length === 1 ? "a counterexample" : "counterexamples"}.`}
      </VizStatus>
    </Figure>
  );
}
