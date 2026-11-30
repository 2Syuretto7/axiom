"use client";

import { parseFormula, printFormula } from "@/lib/assess/logic/formula";
import { letters } from "@/lib/assess/logic/truth-table";
import { Segmented, TRUTH } from "./segmented";

export type ValidityDraft = { valid: boolean | null; row: Record<string, boolean | null> };

/** Valid or invalid; if invalid, a row of truth values that shows it. */
export function ValidityInput({
  premises,
  conclusion,
  value,
  onChange,
}: {
  premises: string[];
  conclusion: string;
  value: ValidityDraft;
  onChange: (value: ValidityDraft) => void;
}) {
  const names = letters(...premises.map(parseFormula), parseFormula(conclusion));
  return (
    <div className="space-y-5">
      <ol className="space-y-1 font-mono text-small text-fg">
        {premises.map((p, i) => (
          <li key={i}>
            <span className="mr-3 text-fg-faint">{i + 1}.</span>
            {printFormula(parseFormula(p))}
          </li>
        ))}
        <li className="border-t border-line pt-1">
          <span className="mr-3 text-fg-faint">∴</span>
          {printFormula(parseFormula(conclusion))}
        </li>
      </ol>
      <Segmented
        label="The argument is"
        options={[
          { value: "valid", text: "Valid", name: "valid" },
          { value: "invalid", text: "Invalid", name: "invalid" },
        ]}
        value={value.valid === null ? null : value.valid ? "valid" : "invalid"}
        onChange={(v) => onChange({ ...value, valid: v === "valid" })}
      />
      {value.valid === false ? (
        <fieldset className="space-y-3">
          <legend className="text-small text-fg-secondary">
            Give a row where every premise is true and the conclusion is false.
          </legend>
          <div className="flex flex-wrap gap-4">
            {names.map((n) => (
              <span key={n} className="inline-flex items-center gap-2">
                <span className="font-mono text-small text-fg">{n}</span>
                <Segmented
                  label={n}
                  options={[...TRUTH]}
                  value={value.row[n] ?? null}
                  onChange={(v) => onChange({ ...value, row: { ...value.row, [n]: v } })}
                />
              </span>
            ))}
          </div>
        </fieldset>
      ) : null}
    </div>
  );
}
