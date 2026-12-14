"use client";

import { useState } from "react";
import { type Formula, evaluate, parse, rows, show, subformulas, tf, vars } from "./logic";
import { Choice, Readout, Viz } from "./parts";

type Mode = "table" | "equivalent" | "valid";

const LABEL: Record<Mode, string> = { table: "One formula", equivalent: "Equivalent?", valid: "Valid argument?" };

/**
 * Truth tables, worked column by column. Three modes: the table of one formula, a test of whether
 * formulas are equivalent, and a test of whether an argument (premises, then conclusion) is valid.
 */
export function TruthTable({ formulas = "¬(P ∨ ¬Q)", mode = "table", full }: { formulas?: string; mode?: string; full?: string }) {
  const [m, setM] = useState<Mode>(mode as Mode);
  const [srcs, setSrcs] = useState<string[]>(formulas.split(";").map((s) => s.trim()));
  const keys = full ? "¬ ∧ ∨ → ↔ ( )" : "¬ ∧ ∨ ( )";

  const fields = m === "table" ? srcs.slice(0, 1) : srcs.length >= 2 ? srcs : [...srcs, ""];
  const parsed = fields.map((s) => parse(s));
  const bad = parsed.findIndex((p) => !p.ok);
  const fs = parsed.filter((p) => p.ok).map((p) => (p as { ok: true; f: Formula }).f);
  const letters = [...new Set(fs.flatMap((f) => vars(f)))].sort();
  const table = rows(letters);
  const cols: Formula[] = bad >= 0 ? [] : m === "table" ? subformulas(fs[0]).filter((f) => f.k !== "var") : fs;

  const values = table.map((v) => cols.map((c) => evaluate(c, v)));
  let verdict = "";
  const hot: boolean[] = table.map(() => false);
  if (bad >= 0) {
    const p = parsed[bad] as { ok: false; error: string };
    verdict = `${m === "valid" && bad === fields.length - 1 ? "The conclusion" : `Formula ${bad + 1}`} is not well formed: ${p.error}.`;
  } else if (m === "table") {
    const last = values.map((r) => r[r.length - 1]);
    verdict = last.every(Boolean)
      ? "True in every row: a tautology."
      : last.every((x) => !x)
        ? "False in every row: a contradiction."
        : `True in ${last.filter(Boolean).length} of ${last.length} rows: neither a tautology nor a contradiction.`;
  } else if (m === "equivalent") {
    table.forEach((_, r) => (hot[r] = new Set(values[r]).size > 1));
    const n = hot.filter(Boolean).length;
    verdict = n === 0 ? "The columns agree in every row: the formulas are equivalent." : `The columns disagree in ${n} ${n === 1 ? "row" : "rows"} (marked): not equivalent.`;
  } else {
    const k = cols.length - 1;
    const good = values.map((r) => r.slice(0, k).every(Boolean));
    const counter = values.map((r, i) => good[i] && !r[k]);
    table.forEach((_, r) => (hot[r] = good[r]));
    const c = counter.findIndex(Boolean);
    verdict =
      c >= 0
        ? `Invalid: in the row ${letters.map((l) => `${l} = ${tf(table[c][l])}`).join(", ")} every premise is true and the conclusion is false.`
        : good.some(Boolean)
          ? "Valid: in every row where all the premises are true (marked), the conclusion is true too."
          : "Valid, but only because the premises are never all true together.";
  }

  const setField = (i: number, s: string) => setSrcs(fields.map((x, j) => (j === i ? s : x)));
  const name = (i: number) => (m === "table" ? "Formula" : m === "valid" ? (i === fields.length - 1 ? "Conclusion" : `Premise ${i + 1}`) : `Formula ${i + 1}`);

  return (
    <Viz>
      <Choice<Mode>
        label="What to test"
        value={m}
        onChange={setM}
        options={(["table", "equivalent", "valid"] as Mode[]).map((v) => ({ value: v, label: LABEL[v] }))}
      />
      <div className="tt-fields">
        {fields.map((s, i) => (
          <label key={i} className="formula-label">
            <span className="stepper-label tt-name">{name(i)}</span>
            <input className="formula-field" value={s} spellCheck={false} onChange={(e) => setField(i, e.target.value)} />
          </label>
        ))}
        {m !== "table" ? (
          <div className="formula-keys">
            <button type="button" className="viz-button" disabled={fields.length >= 4} onClick={() => setSrcs(m === "valid" ? [...fields.slice(0, -1), "", fields[fields.length - 1]] : [...fields, ""])}>
              {m === "valid" ? "Add a premise" : "Add a formula"}
            </button>
            <button type="button" className="viz-button" disabled={fields.length <= 2} onClick={() => setSrcs(m === "valid" ? [...fields.slice(0, -2), fields[fields.length - 1]] : fields.slice(0, -1))}>
              Remove one
            </button>
          </div>
        ) : null}
        <p className="viz-hint">
          Type with capital letters and {keys}, or with ~ &amp; |{full ? " > =" : ""} on a keyboard.
        </p>
      </div>
      {bad < 0 && letters.length <= 4 ? (
        <div className="tt-scroll">
          <table className="viz-table tt">
            <thead>
              <tr>
                {letters.map((l) => (
                  <th key={l} scope="col">
                    {l}
                  </th>
                ))}
                {cols.map((c, j) => (
                  <th key={j} scope="col" className={m === "valid" && j === cols.length - 1 ? "tt-concl" : undefined}>
                    {show(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((v, r) => (
                <tr key={r} className={hot[r] ? "now" : undefined}>
                  {letters.map((l) => (
                    <td key={l} className="num">
                      {tf(v[l])}
                    </td>
                  ))}
                  {values[r].map((x, j) => (
                    <td key={j} className={`num${m === "table" && j === cols.length - 1 ? " hot" : ""}${!x ? " tt-f" : ""}`}>
                      {tf(x)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {bad < 0 && letters.length > 4 ? <p className="viz-hint">Up to four letters, please: five would need 32 rows.</p> : null}
      <Readout>{verdict}</Readout>
    </Viz>
  );
}
