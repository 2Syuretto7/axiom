"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

function phiOf(n: number) {
  let c = 0;
  for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
  return c;
}

/** The powers a, a², a³, … modulo n for every a prime to n: each row returns to 1 at the order of a, which divides φ(n). */
export function OrderGrid() {
  const [n, setN] = useState(13);
  const phi = phiOf(n);
  const units = Array.from({ length: n }, (_, i) => i).filter((a) => a >= 1 && gcd(a, n) === 1);
  const rows = units.map((a) => {
    const pw: number[] = [];
    let x = 1;
    let ord = 0;
    for (let k = 1; k <= phi; k++) {
      x = (x * a) % n;
      pw.push(x);
      if (x === 1 % n && !ord) ord = k;
    }
    return { a, pw, ord };
  });
  const prim = rows.filter((r) => r.ord === phi).map((r) => r.a);
  const orders = [...new Set(rows.map((r) => r.ord))].sort((x, y) => x - y);
  return (
    <Viz label="orders modulo n">
      <Controls>
        <Stepper label="n" value={n} min={3} max={30} onChange={setN} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>a</th>
              {Array.from({ length: phi }, (_, k) => (
                <th key={k}>a^{k + 1}</th>
              ))}
              <th>order</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.a}>
                <th>{r.a}</th>
                {r.pw.map((v, k) => (
                  <td key={k} className={k + 1 === r.ord ? "hot" : undefined} style={{ opacity: k + 1 > r.ord ? 0.35 : 1 }}>
                    {v}
                  </td>
                ))}
                <td>{r.ord}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`φ(${n}) = ${phi}. The orders that occur are ${orders.join(", ")}, all divisors of ${phi}; after its order each row repeats (dimmed). ${prim.length ? `The primitive roots, of order ${phi}, are ${prim.join(", ")}: there are ${prim.length} = φ(${phi}) of them, and the powers of any one run through all ${phi} reduced residues.` : `No element has order ${phi}: ${n} has no primitive root, and the largest order is ${orders[orders.length - 1]}.`}`}
      </Readout>
    </Viz>
  );
}
