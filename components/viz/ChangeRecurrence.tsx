"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type System = "cents" | "rupees";

const SYSTEMS: Record<System, { coins: number[]; names: string[]; step: number; max: number; unit: string }> = {
  cents: { coins: [1, 5, 10, 25, 50], names: ["P", "N", "D", "Q", "C"], step: 5, max: 100, unit: "cents" },
  rupees: { coins: [1, 2, 5, 10, 20], names: ["A", "B", "E", "G", "K"], step: 1, max: 30, unit: "rupees" },
};

/** Concrete Mathematics 7.1: ways to make change, by the recurrences X(n) = X(n − d) + Y(n) read off from (1 − z^d)X = Y. */
export function ChangeRecurrence() {
  const [sys, setSys] = useState<System>("cents");
  const S = SYSTEMS[sys];
  const [target, setTarget] = useState(50);
  const n = Math.min(target, S.max);
  // rows[i][m] = ways to pay m using the first i + 1 coins
  const rows: number[][] = [];
  let prev: number[] = [];
  for (let i = 0; i < S.coins.length; i++) {
    const d = S.coins[i];
    const row: number[] = [];
    for (let m = 0; m <= n; m++) {
      const base = i === 0 ? (m === 0 ? 1 : 0) : prev[m];
      row.push(base + (m >= d ? row[m - d] : 0));
    }
    rows.push(row);
    prev = row;
  }
  const cols: number[] = [];
  for (let m = 0; m <= n; m += S.step) cols.push(m);
  return (
    <Viz label="making change">
      <Controls>
        <Choice
          label="coins"
          options={[
            { value: "cents", label: "1, 5, 10, 25, 50 cents" },
            { value: "rupees", label: "Rs 1, 2, 5, 10, 20" },
          ]}
          value={sys}
          onChange={(v) => {
            setSys(v);
            setTarget(v === "cents" ? 50 : 20);
          }}
        />
      </Controls>
      <Controls>
        <Stepper label="amount" value={n} min={0} max={S.max} step={S.step} onChange={setTarget} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>n</th>
            {cols.map((m) => (
              <th key={m}>{m}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th>
                {S.names[i]} (up to {S.coins[i]})
              </th>
              {cols.map((m) => (
                <td key={m} className={m === n && i === rows.length - 1 ? "hot" : ""}>
                  {row[m]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`There are ${rows[rows.length - 1][n]} ways to pay ${n} ${S.unit}. Row by row, each generating function is the previous one divided by 1 − z^d, so (1 − z^d)·X = Y, and comparing coefficients of zⁿ gives X(n) = X(n − d) + Y(n): each entry is the entry above it plus the entry for n − d in its own row. Every number costs one addition, as in Pascal's triangle.`}
      </Readout>
    </Viz>
  );
}
