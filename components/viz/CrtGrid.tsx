"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** Place each x = 0, …, mn − 1 in the cell (x mod m, x mod n). With gcd(m, n) = 1 every cell gets exactly one number. */
export function CrtGrid() {
  const [m, setM] = useState(3);
  const [n, setN] = useState(5);
  const [shown, setShown] = useState(15);
  const g = gcd(m, n);
  const total = m * n;
  const cells: (number | null)[][] = Array.from({ length: m }, () => Array<number | null>(n).fill(null));
  const clash: string[] = [];
  for (let x = 0; x < Math.min(shown, total); x++) {
    const r = x % m;
    const c = x % n;
    if (cells[r][c] === null) cells[r][c] = x;
    else clash.push(`${x}`);
  }
  const filled = cells.flat().filter((v) => v !== null).length;
  return (
    <Viz label="the Chinese remainder theorem">
      <Controls>
        <Stepper label="m" value={m} min={2} max={9} onChange={(v) => { setM(v); setShown(Math.min(shown, v * n)); }} />
        <Stepper label="n" value={n} min={2} max={9} onChange={(v) => { setN(v); setShown(Math.min(shown, m * v)); }} />
        <Stepper label="Placed" value={Math.min(shown, total)} min={0} max={total} onChange={setShown} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>mod {m} \ mod {n}</th>
              {Array.from({ length: n }, (_, c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cells.map((row, r) => (
              <tr key={r}>
                <th>{r}</th>
                {row.map((v, c) => (
                  <td key={c} className={v !== null && v === Math.min(shown, total) - 1 ? "hot" : undefined}>
                    {v === null ? "·" : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {g === 1
          ? `gcd(${m}, ${n}) = 1. Counting x = 0, 1, 2, … moves one step down and one step right each time, wrapping round, and the walk visits all ${total} cells before repeating: each pair of remainders comes from exactly one x modulo ${total}. ${filled === total ? "The grid is full." : `${filled} of ${total} cells filled so far.`}`
          : `gcd(${m}, ${n}) = ${g}. The walk returns to its start after only lcm(${m}, ${n}) = ${total / g} steps, so only ${total / g} of the ${total} cells are ever reached${clash.length ? `, and from x = ${clash[0]} on, numbers land on cells already taken` : ""}. Pairs of remainders that differ in their residue mod ${g} never occur together.`}
      </Readout>
    </Viz>
  );
}
