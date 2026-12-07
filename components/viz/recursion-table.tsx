"use client";

import { useState } from "react";
import { SEQUENCES, sequence, type SequenceKey } from "@/lib/viz/induction";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A sequence built from its recursive definition, one row at a time. Each
 * row shows its value and the values above it that the rule used, so the
 * table never needs a value it has not already worked out.
 */
export function RecursionTable() {
  const [key, setKey] = useState<SequenceKey>("factorial");
  const [count, setCount] = useState(6);
  const s = sequence(key);
  const rows = s.rows(count);
  const last = rows[rows.length - 1];
  const back = key === "fibonacci" ? "the two rows above it" : "the row above it";
  const status =
    rows.length === 1 || (key === "fibonacci" && rows.length === 2)
      ? `${s.definition}. The first ${key === "fibonacci" ? "two values are" : "value is"} given by the base; add rows to apply the rule.`
      : `Row ${last.n} is ${last.value}, worked out as ${last.from} from ${back}. No row needs a value below it, so the definition fixes every value, one at a time.`;

  return (
    <Figure
      kind="recursion-table"
      title="Building a sequence"
      description={
        <>
          A table that builds a sequence from its recursive definition: factorials, powers of 2, the
          sums 1 + 2 + … + n, or the Fibonacci numbers. Each row gives n, the value, and how the
          value was worked out from the base or from the rows above it. Add rows one at a time to
          watch the rule at work.
        </>
      }
    >
      <Choice
        label="Sequence"
        options={SEQUENCES.map((q) => ({ value: q.key, label: q.label }))}
        value={key}
        onChange={(k) => setKey(k)}
      />
      <ControlRow>
        <Stepper label="Rows" value={count} min={1} max={12} onChange={setCount} />
      </ControlRow>
      <p className="mt-4 font-mono text-small text-fg-secondary">{s.definition}</p>
      <table
        className="mt-3 w-full border-collapse font-mono text-small tabular-nums"
        data-testid="recursion"
        data-last={last.value}
      >
        <thead>
          <tr className="border-b border-line text-left text-fg-secondary">
            <th scope="col" className="py-1.5 pr-3 font-normal">
              n
            </th>
            <th scope="col" className="py-1.5 pr-3 font-normal">
              Value
            </th>
            <th scope="col" className="py-1.5 font-normal">
              From
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.n} className="border-b border-line" data-n={r.n} data-value={r.value}>
              <td className="py-1.5 pr-3 text-fg-secondary">{r.n}</td>
              <td className="py-1.5 pr-3 text-fg">{r.value}</td>
              <td className="py-1.5 text-fg-secondary">{r.from}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <VizStatus verdict={key}>{status}</VizStatus>
    </Figure>
  );
}
