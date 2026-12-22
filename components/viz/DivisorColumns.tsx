"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { up } from "./groups";
import { tint } from "./gparts";

/** The partitions of k, largest parts first. */
export function partitions(k: number, most = k): number[][] {
  if (k === 0) return [[]];
  return Array.from({ length: Math.min(k, most) }, (_, i) => Math.min(k, most) - i).flatMap((a) => partitions(k - a, a).map((rest) => [a, ...rest]));
}
const N: Record<string, [number, number][]> = { "180": [[2, 2], [3, 2], [5, 1]], "72": [[2, 3], [3, 2]], "432": [[2, 4], [3, 3]], "1800": [[2, 3], [3, 2], [5, 2]] };

/** Dummit and Foote 5.2: elementary divisors in rows, invariant factors down the columns. */
export function DivisorColumns() {
  const [n, setN] = useState("180");
  const [pick, setPick] = useState<number[]>([1, 1, 0]);
  const rows = N[n].map(([p, a], i) => {
    const all = partitions(a);
    return { p, all, at: (pick[i] ?? 0) % all.length };
  });
  const parts = rows.map((r) => r.all[r.at]);
  const wide = Math.max(...parts.map((q) => q.length));
  const factors = Array.from({ length: wide }, (_, j) => rows.reduce((s, r, i) => s * r.p ** (parts[i][j] ?? 0), 1));
  const elementary = rows.flatMap((r, i) => parts[i].map((e) => r.p ** e));
  const count = rows.reduce((s, r) => s * r.all.length, 1);
  return (
    <Viz label="from elementary divisors to invariant factors">
      <Controls>
        <Choice label="Order n" value={n} onChange={(v) => {
          setN(v);
          setPick([1, 1, 0]);
        }} options={Object.keys(N).map((value) => ({ value, label: value }))} />
        {rows.map((r, i) => (
          <Choice key={r.p} label={`${r.p}-part: a partition of ${N[n][i][1]}`} value={String(r.at)} onChange={(v) => setPick(rows.map((x, j) => (j === i ? Number(v) : x.at)))} options={r.all.map((q, k) => ({ value: String(k), label: q.join(" + ") }))} />
        ))}
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table" style={{ fontSize: 17 }}>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.p}>
                <th>p = {r.p}</th>
                {factors.map((_, j) => (
                  <td key={j} style={{ background: parts[i][j] ? tint(j, 4, 0.3) : undefined, padding: "6px 14px" }}>
                    {parts[i][j] ? `${r.p}${parts[i][j] > 1 ? up(parts[i][j]) : ""}` : "1"}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th>multiply down</th>
              {factors.map((f, j) => (
                <td key={j} className="gp-hit" style={{ background: tint(j, 4, 0.45), padding: "6px 14px" }}>
                  {f}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        Elementary divisors {elementary.join(", ")}: the group is {elementary.map((e) => `ℤ/${e}`).join(" × ")}. Coprime factors in one column merge, so it is also {factors.map((f) => `ℤ/${f}`).join(" × ")}{factors.length > 1 ? `, and ${[...factors].reverse().join(" | ")}` : ", which is cyclic"}. The rows can be chosen in {rows.map((r) => r.all.length).join(" · ")} = {count} ways, so there are {count} abelian groups of order {n}. The largest order of an element is {factors[0]}.
      </Readout>
    </Viz>
  );
}
