"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Search x^n + y^n = z^n for x ≤ y ≤ N: for n = 2 there are exact hits; for n ≥ 3 only near misses, as Fermat's last theorem demands. */
export function FermatNearMiss() {
  const [n, setN] = useState(3);
  const [N, setNN] = useState(60);
  const exp = (v: number) => BigInt(v) ** BigInt(n);
  const rows: { x: number; y: number; z: number; d: bigint }[] = [];
  for (let x = 1; x <= N; x++)
    for (let y = x; y <= N; y++) {
      const s = exp(x) + exp(y);
      const zf = Math.round(Math.pow(Number(s), 1 / n));
      for (const z of [zf - 1, zf, zf + 1]) {
        if (z <= y) continue;
        const d = s - exp(z);
        const ad = d < BigInt(0) ? -d : d;
        if (ad * BigInt(1000) <= exp(z)) rows.push({ x, y, z, d });
      }
    }
  const abs = (d: bigint) => (d < BigInt(0) ? -d : d);
  rows.sort((a, b) => {
    const da = abs(a.d);
    const db = abs(b.d);
    return da < db ? -1 : da > db ? 1 : a.z - b.z;
  });
  const shown = rows.slice(0, 8);
  const exact = rows.filter((r) => r.d === BigInt(0)).length;
  return (
    <Viz label="searching for solutions of x^n + y^n = z^n">
      <Controls>
        <Stepper label="n" value={n} min={2} max={6} onChange={setN} />
        <Stepper label="x, y up to" value={N} min={10} max={120} onChange={setNN} />
      </Controls>
      <div className="viz-table viz-table-tight">
        <table>
          <tbody>
            <tr>
              <th>x</th>
              <th>y</th>
              <th>z</th>
              <th>
                x^{n} + y^{n} − z^{n}
              </th>
            </tr>
            {shown.map((r) => (
              <tr key={`${r.x}-${r.y}-${r.z}`}>
                <td>{r.x}</td>
                <td>{r.y}</td>
                <td>{r.z}</td>
                <td className={r.d === BigInt(0) ? "hot" : undefined}>{r.d.toString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {n === 2
          ? `For n = 2 there are ${exact} exact solutions with x ≤ y ≤ ${N}: the Pythagorean triples.`
          : `For n = ${n} there is no exact solution, only near misses${shown.length ? `; the closest is ${shown[0].x}^${n} + ${shown[0].y}^${n} = ${shown[0].z}^${n} ${shown[0].d < BigInt(0) ? "−" : "+"} ${abs(shown[0].d).toString()}` : ""}. Fermat's last theorem (Wiles, 1995) says this persists however far the search goes.`}
      </Readout>
    </Viz>
  );
}
