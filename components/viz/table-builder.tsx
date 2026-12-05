"use client";

import { useState } from "react";
import { buildTable } from "@/lib/viz/logic";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";
import { LogicTable } from "./logic-table";

const SENTENCES = [
  { source: "(P & Q) -> ~R", label: "(P ∧ Q) → ¬R" },
  { source: "~(P | Q) | R", label: "¬(P ∨ Q) ∨ R" },
  { source: "(P -> Q) <-> (~Q -> ~P)", label: "(P → Q) ↔ (¬Q → ¬P)" },
];

/**
 * A truth table filled in one column at a time: the letters first, then
 * each part of the sentence from the smallest out, each worked out from
 * columns already there, and the whole sentence last, from its main
 * connective.
 */
export function TableBuilder() {
  const [which, setWhich] = useState(0);
  const [shown, setShown] = useState(0);
  const table = buildTable(SENTENCES[which].source);
  const total = table.steps.length;
  const last = table.steps[shown - 1];
  const next = table.steps[shown];
  const rowsCount = table.rows.length;
  const trueRows = (values: boolean[]) => values.filter(Boolean).length;
  const verdict = shown === 0 ? "start" : shown === total ? "done" : "building";

  return (
    <Figure
      kind="table-builder"
      title="Building a table"
      description={
        <>
          A truth table for a chosen sentence, built one column at a time. The table starts with a
          column for each letter, listing every way of making the letters true or false in the
          standard order. Each press adds the column for the next part of the sentence, from the
          smallest part out, worked out from columns already there. The last column is the whole
          sentence, found from its main connective. The status says how each column follows from its
          parts and in how many rows it is true.
        </>
      }
    >
      <Choice
        label="Sentence"
        options={SENTENCES.map((s, i) => ({ value: i, label: s.label }))}
        value={which}
        onChange={(i) => {
          setWhich(i);
          setShown(0);
        }}
      />
      <ControlRow>
        <Control disabled={shown >= total} onClick={() => setShown(shown + 1)}>
          Next column
        </Control>
        <Control disabled={shown === 0} onClick={() => setShown(0)}>
          Start again
        </Control>
      </ControlRow>
      <p
        className="mt-4 font-mono text-small text-fg-secondary"
        data-testid="columns"
        data-count={shown}
      >
        {shown} of {total} columns for the parts
      </p>
      <LogicTable
        caption={`Truth table for ${SENTENCES[which].label}`}
        columns={[
          ...table.base,
          ...table.steps.slice(0, shown).map((c, i) => ({ ...c, strong: i === total - 1 })),
        ]}
      />
      <VizStatus verdict={verdict}>
        {shown === 0 ? (
          <>
            The table has {rowsCount} rows, one for each way of making{" "}
            {table.letters.join(", ").replace(/, (?=[^,]*$)/, " and ")} true or false. The first
            part to fill in is <span className="font-mono">{next.label}</span>.
          </>
        ) : shown === total ? (
          <>
            The last column is the whole sentence. Its main connective is{" "}
            <span className="font-mono">{last.connective}</span>, so it is {last.rule}. It is true
            in {trueRows(last.values)} of {rowsCount} rows
            {trueRows(last.values) === rowsCount ? ": a tautology" : ""}.
          </>
        ) : (
          <>
            The column for <span className="font-mono">{last.label}</span> is {last.rule}. It is
            true in {trueRows(last.values)} of {rowsCount} rows. Next:{" "}
            <span className="font-mono">{next.label}</span>.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
