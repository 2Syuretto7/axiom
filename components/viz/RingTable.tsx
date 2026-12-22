"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type RingKey, characteristic, idempotents, nilpotents, ring, units, zeroDivisors } from "./rings";
import { tint } from "./gparts";

const KEYS: RingKey[] = ["z6", "z7", "z8", "z12", "z2z2", "f4", "dual"];

/** Dummit and Foote 7.1: every non-zero element of a finite commutative ring is a unit or a zero divisor. */
export function RingTable() {
  const [key, setKey] = useState<RingKey>("z6");
  const [sel, setSel] = useState(2);
  const R = ring(key);
  const a = sel % R.n;
  const [U, Z, E, N] = [units(R), zeroDivisors(R), idempotents(R), nilpotents(R)];
  const colour = (x: number) => (U.includes(x) ? tint(0, 3, 0.35) : Z.includes(x) ? "color-mix(in srgb, var(--error) 28%, transparent)" : undefined);
  const row = R.mul[a];
  const list = (A: number[]) => (A.length ? A.map((x) => R.names[x]).join(", ") : "none");
  const b = U.includes(a) ? row.indexOf(R.one) : row.findIndex((x, i) => i > 0 && x === 0);
  return (
    <Viz label="units and zero divisors in a table">
      <Controls>
        <Choice label="Ring" value={key} onChange={(k) => {
          setKey(k);
          setSel(2);
        }} options={KEYS.map((k) => ({ value: k, label: ring(k).label }))} />
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table">
          <thead>
            <tr>
              <th>×</th>
              {R.names.map((n) => (
                <th key={n}>{n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {R.mul.map((r, i) => (
              <tr key={i}>
                <th style={{ background: colour(i) }}>
                  <button type="button" aria-pressed={i === a} aria-label={`Row of ${R.names[i]}`} onClick={() => setSel(i)}>
                    {R.names[i]}
                  </button>
                </th>
                {r.map((x, j) => (
                  <td key={j} className={i === a && j === b ? "gp-hit" : undefined} style={{ background: x === R.one ? tint(0, 3, 0.35) : x === 0 && i && j ? "color-mix(in srgb, var(--error) 28%, transparent)" : undefined, opacity: i === a ? 1 : 0.65 }}>
                    {R.names[x]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {a === 0 ? "The row of 0 is all zeros." : U.includes(a) ? `${R.names[a]} is a unit: its row contains 1, since ${R.names[a]} · ${R.names[b]} = 1. The row repeats nothing.` : `${R.names[a]} is a zero divisor: ${R.names[a]} · ${R.names[b]} = 0. Its row never reaches 1.`} Units: {list(U)}. Zero divisors: {list(Z)}. Idempotents: {list(E)}. {N.length > 1 ? `Nilpotent: ${list(N)}. ` : ""}Characteristic {characteristic(R)}. {Z.length ? "This is not an integral domain." : "There are no zero divisors, and every non-zero element is a unit: a field."}
      </Readout>
    </Viz>
  );
}
