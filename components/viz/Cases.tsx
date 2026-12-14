"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Expr = { label: string; f: (n: number) => number };

const EXPRS: Record<string, Expr> = {
  sq: { label: "n²", f: (n) => n * n },
  four: { label: "n⁴", f: (n) => n ** 4 },
  sqn: { label: "n² + n", f: (n) => n * n + n },
  cube: { label: "n³ − n", f: (n) => n ** 3 - n },
  h15: { label: "n² + 3n + 4", f: (n) => n * n + 3 * n + 4 },
  h14: { label: "5n² + 3n + 7", f: (n) => 5 * n * n + 3 * n + 7 },
};

const mod = (a: number, d: number) => ((a % d) + d) % d;
const minus = (n: number) => (n < 0 ? `−${-n}` : String(n));

function caseName(k: number, r: number) {
  if (k === 1) return "every n";
  if (k === 2) return r === 0 ? "n even" : "n odd";
  return r === 0 ? `n = ${k}q` : `n = ${k}q + ${r}`;
}

/**
 * Proof by cases on the remainder of n: split the integers into k cases by n's remainder,
 * and see whether each case settles the remainder of an expression on division by d.
 */
export function Cases({ expr = "sq", d: d0 = "4", k: k0 = "2" }: { expr?: string; d?: string; k?: string }) {
  const [key, setKey] = useState(expr in EXPRS ? expr : "sq");
  const [d, setD] = useState(Number(d0) || 4);
  const [k, setK] = useState(Number(k0) || 2);
  const e = EXPRS[key];

  // f(n) mod d depends only on n mod d, so q = 0, …, d − 1 covers every n in the case.
  const rows = Array.from({ length: k }, (_, r) => {
    const all = new Set(Array.from({ length: d }, (_, q) => mod(e.f(r + k * q), d)));
    const shown = [-1, 0, 1, 2, 3].map((q) => r + k * q);
    return { r, all: [...all].sort((a, b) => a - b), shown };
  });
  const settled = rows.every((row) => row.all.length === 1);
  const values = [...new Set(rows.flatMap((row) => row.all))].sort((a, b) => a - b);
  const loose = rows.filter((row) => row.all.length > 1).map((row) => caseName(k, row.r));

  return (
    <Viz>
      <Controls>
        <Choice
          label="Expression"
          value={key}
          onChange={(v) => setKey(v)}
          options={Object.entries(EXPRS).map(([v, x]) => ({ value: v, label: x.label }))}
        />
        <Stepper label="divide by" value={d} min={2} max={9} onChange={setD} />
        <Stepper label="cases" value={k} min={1} max={6} onChange={setK} />
      </Controls>
      <div className="q-wrap">
        <table className="cs-table">
          <caption>
            Remainder of {e.label} on division by {d}, case by case
          </caption>
          <thead>
            <tr>
              <th scope="col">Case</th>
              <th scope="col" colSpan={5}>
                n, and the remainder
              </th>
              <th scope="col">In this case</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.r}>
                <th scope="row">{caseName(k, row.r)}</th>
                {row.shown.map((n) => (
                  <td key={n} className="cs-cell">
                    <span className="cs-n">{minus(n)}</span>
                    <span className="cs-rem">{mod(e.f(n), d)}</span>
                  </td>
                ))}
                <td className={row.all.length === 1 ? "cs-verdict cs-yes" : "cs-verdict cs-no"}>
                  {row.all.length === 1 ? `always ${row.all[0]}` : `varies: ${row.all.join(", ")}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {k === 1
          ? `With a single case there is nothing to split. The remainder of ${e.label} on division by ${d} takes the values ${values.join(", ")}.`
          : settled
            ? `Every case settles it, so the remainder of ${e.label} on division by ${d} is always ${values.length === 1 ? values[0] : values.slice(0, -1).join(", ") + " or " + values[values.length - 1]}. Every integer falls in one of these ${k} cases, so a proof that treats them in turn covers all n.`
            : `Not settled: in ${loose.length === 1 ? "the case" : "the cases"} ${loose.join(", ")} the remainder still varies. Try a different number of cases.`}
      </Readout>
    </Viz>
  );
}
