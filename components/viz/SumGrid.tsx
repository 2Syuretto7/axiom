"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Region = "square" | "upper" | "strict";
type Term = "jk" | "one" | "diff";

const REG: Record<Region, { label: string; in: (j: number, k: number) => boolean }> = {
  square: { label: "1 ≤ j, k ≤ n", in: () => true },
  upper: { label: "1 ≤ j ≤ k ≤ n", in: (j, k) => j <= k },
  strict: { label: "1 ≤ j < k ≤ n", in: (j, k) => j < k },
};

const TERMS: Record<Term, { label: string; f: (j: number, k: number) => number; show: (j: number, k: number) => string }> = {
  jk: { label: "j·k", f: (j, k) => j * k, show: (j, k) => String(j * k) },
  one: { label: "1", f: () => 1, show: () => "1" },
  diff: { label: "1/(k − j)", f: (j, k) => (k > j ? 1 / (k - j) : 0), show: (j, k) => (k > j ? (k - j === 1 ? "1" : `1/${k - j}`) : "–") },
};

/** A double sum over a region of the (j, k) grid, added up by rows and by columns. */
export function SumGrid() {
  const [n, setN] = useState(5);
  const [region, setRegion] = useState<Region>("upper");
  const [term0, setTerm] = useState<Term>("jk");
  const term: Term = term0 === "diff" && region !== "strict" ? "jk" : term0;
  const idx = Array.from({ length: n }, (_, i) => i + 1);
  const val = (j: number, k: number) => (REG[region].in(j, k) ? TERMS[term].f(j, k) : 0);
  const rows = idx.map((j) => idx.reduce((s, k) => s + val(j, k), 0));
  const cols = idx.map((k) => idx.reduce((s, j) => s + val(j, k), 0));
  const total = rows.reduce((s, x) => s + x, 0);
  const fmt = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(3));
  return (
    <Viz label="double sums">
      <Controls>
        <Stepper label="n" value={n} min={1} max={8} onChange={setN} />
        <Choice label="region" value={region} onChange={setRegion} options={(Object.keys(REG) as Region[]).map((r) => ({ value: r, label: REG[r].label }))} />
        <Choice
          label="term"
          value={term}
          onChange={setTerm}
          options={(Object.keys(TERMS) as Term[]).filter((t) => t !== "diff" || region === "strict").map((t) => ({ value: t, label: TERMS[t].label }))}
        />
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>j \ k</th>
            {idx.map((k) => (
              <th key={k}>{k}</th>
            ))}
            <th>row sum</th>
          </tr>
        </thead>
        <tbody>
          {idx.map((j) => (
            <tr key={j}>
              <th>{j}</th>
              {idx.map((k) => (
                <td key={k} className={REG[region].in(j, k) ? "hot" : undefined}>
                  {REG[region].in(j, k) ? TERMS[term].show(j, k) : "·"}
                </td>
              ))}
              <td>{fmt(rows[j - 1])}</td>
            </tr>
          ))}
          <tr>
            <th>column sum</th>
            {idx.map((k) => (
              <td key={k}>{fmt(cols[k - 1])}</td>
            ))}
            <td>{fmt(total)}</td>
          </tr>
        </tbody>
      </table>
      <Readout>
        {`Σ ${TERMS[term].label} over ${REG[region].label}, n = ${n}. Adding the rows first (sum on k, then j) gives ${rows.map(fmt).join(" + ")}; adding the columns first (sum on j, then k) gives ${cols.map(fmt).join(" + ")}. Both are ${fmt(total)}.`}
      </Readout>
    </Viz>
  );
}
