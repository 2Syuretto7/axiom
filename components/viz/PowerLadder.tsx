"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

function mulmod(a: number, b: number, n: number) {
  return Number((BigInt(a) * BigInt(b)) % BigInt(n));
}

/** Binary exponentiation: square repeatedly, keep the powers a^(2^j) that match the 1s in the binary digits of k. */
export function PowerLadder() {
  const [a, setA] = useState(5);
  const [k, setK] = useState(110);
  const [n, setN] = useState(131);
  const bits = k.toString(2);
  const rows: { j: number; p: number; bit: string }[] = [];
  let p = ((a % n) + n) % n;
  for (let j = 0; j < bits.length; j++) {
    rows.push({ j, p, bit: bits[bits.length - 1 - j] });
    p = mulmod(p, p, n);
  }
  let acc = 1 % n;
  const used: string[] = [];
  for (const r of rows)
    if (r.bit === "1") {
      acc = mulmod(acc, r.p, n);
      used.push(String(r.p));
    }
  const mults = rows.length - 1 + Math.max(used.length - 1, 0);
  return (
    <Viz label="powers by repeated squaring">
      <Controls>
        <NumberField label="a" value={a} min={0} max={99999} onChange={setA} />
        <NumberField label="k" value={k} min={1} max={999999999} onChange={setK} />
        <NumberField label="n" value={n} min={2} max={999999} onChange={setN} />
      </Controls>
      <p className="mono-line">
        k = {k} = ({bits})₂
      </p>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>j</th>
              <th>a^(2^j) mod n</th>
              <th>bit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.j}>
                <td>{r.j}</td>
                <td className={r.bit === "1" ? "hot" : undefined}>{r.p}</td>
                <td>{r.bit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        {a}^{k} ≡ {used.join(" · ")} ≡ <span className="hot">{acc}</span> (mod {n})
      </p>
      <Readout>
        {`Each row squares the one above, modulo ${n}. The highlighted rows are the powers a^(2^j) for which binary digit j of k is 1, and their product is a^k. That took ${mults} multiplications instead of ${k - 1}.`}
      </Readout>
    </Viz>
  );
}
