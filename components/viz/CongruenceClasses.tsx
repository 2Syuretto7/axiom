"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const LO = -12;
const HI = 27;

/** Rosen 9.5: the equivalence classes of congruence modulo m, which partition the integers. */
export function CongruenceClasses() {
  const [m, setM] = useState(4);
  const [a, setA] = useState(5);
  const r = ((a % m) + m) % m;
  const rows: number[][] = Array.from({ length: m }, () => []);
  for (let x = LO; x <= HI; x++) rows[((x % m) + m) % m].push(x);
  return (
    <Viz label="Congruence classes">
      <Controls>
        <Stepper label="m" value={m} min={1} max={9} onChange={setM} />
        <Stepper label="a" value={a} min={LO} max={HI} onChange={setA} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <th className={i === r ? "hot" : ""}>{`[${i}]`}</th>
              <td className="mono-line" style={{ textAlign: "left" }}>
                {`… ${row.join(", ")} …`}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`a ≡ b (mod ${m}) when ${m} divides a − b. The ${m} rows are the equivalence classes [0], ..., [${m - 1}]: every integer lies in exactly one row, so they partition the integers. Here ${a} lies in [${r}]_${m} = {..., ${r - 2 * m}, ${r - m}, ${r}, ${r + m}, ${r + 2 * m}, ...}, the integers that leave remainder ${r} on division by ${m}.`}
      </Readout>
    </Viz>
  );
}
