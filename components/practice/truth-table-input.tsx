"use client";

import { Cross } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { parseFormula, printFormula } from "@/lib/assess/logic/formula";
import { letters, rows } from "@/lib/assess/logic/truth-table";
import { Segmented, TRUTH } from "./segmented";

/** A truth table whose last column the learner fills in, row by row. */
export function TruthTableInput({
  formula,
  value,
  onChange,
  wrongRows = [],
}: {
  formula: string;
  value: Array<boolean | null>;
  onChange: (value: Array<boolean | null>) => void;
  wrongRows?: number[];
}) {
  const f = parseFormula(formula);
  const names = letters(f);
  const table = rows(names);
  const heading = printFormula(f);

  return (
    <div className="overflow-x-auto">
      <table className="border-collapse text-small">
        <caption className="sr-only">Truth table for {heading}</caption>
        <thead>
          <tr>
            {names.map((n) => (
              <th
                key={n}
                scope="col"
                className="border-b border-line px-3 py-2 text-left font-mono font-normal text-fg-faint"
              >
                {n}
              </th>
            ))}
            <th
              scope="col"
              className="border-b border-l border-line px-3 py-2 text-left font-mono font-normal text-fg"
            >
              {heading}
            </th>
          </tr>
        </thead>
        <tbody>
          {table.map((row, i) => {
            const wrong = wrongRows.includes(i);
            return (
              <tr key={i} className={cn(wrong && "bg-active-fill")}>
                {names.map((n) => (
                  <td
                    key={n}
                    className="border-b border-line px-3 py-1.5 font-mono text-fg-secondary"
                  >
                    {row[n] ? "T" : "F"}
                  </td>
                ))}
                <td className="border-b border-l border-line px-3 py-1.5">
                  <span className="flex items-center gap-3">
                    <Segmented
                      label={`Row ${i + 1}`}
                      options={[...TRUTH]}
                      value={value[i] ?? null}
                      invalid={wrong}
                      onChange={(v) => {
                        const next = [...value];
                        while (next.length < table.length) next.push(null);
                        next[i] = v;
                        onChange(next);
                      }}
                    />
                    {wrong ? (
                      <span className="inline-flex items-center gap-1 text-caption text-error">
                        <Cross /> Wrong
                      </span>
                    ) : null}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
