"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, centre, classes, group, isAbelian, subgroups } from "./groups";
import { PickGroup } from "./gparts";

const BY: Record<string, GroupKey[]> = { "8": ["z8", "z4z2", "z2z2z2", "d8", "q8"], "12": ["z12", "z6z2", "a4", "d12", "dic12"], "9": ["z9", "z3z3"], "10": ["z10", "d10"], "6": ["z6", "s3"], "4": ["z4", "v4"], "14": ["z14", "d14"] };

/** Dummit and Foote 5.3: easy invariants tell the small groups apart. */
export function GroupFingerprint() {
  const [n, setN] = useState("8");
  const [a, setA] = useState<GroupKey>("d8");
  const [b, setB] = useState<GroupKey>("q8");
  const keys = BY[n];
  const [A, B] = [group(keys.includes(a) ? a : keys[0]), group(keys.includes(b) ? b : keys[1])];
  const orders = Array.from({ length: Number(n) }, (_, i) => i + 1).filter((d) => Number(n) % d === 0);
  const rows: [string, (G: typeof A) => string | number][] = [
    ["abelian?", (G) => (isAbelian(G) ? "yes" : "no")],
    ...orders.slice(1).map((d): [string, (G: typeof A) => number] => [`elements of order ${d}`, (G) => G.ord.filter((x) => x === d).length]),
    ["order of the centre", (G) => centre(G).length],
    ["conjugacy classes", (G) => classes(G).length],
    ["subgroups", (G) => subgroups(G).length],
  ];
  const off = rows.filter(([, f]) => f(A) !== f(B));
  return (
    <Viz label="fingerprints of small groups">
      <Controls>
        <Choice label="Order" value={n} onChange={setN} options={["4", "6", "8", "9", "10", "12", "14"].map((value) => ({ value, label: value }))} />
        <PickGroup label="First group" keys={keys} value={keys.includes(a) ? a : keys[0]} onChange={setA} />
        <PickGroup label="Second group" keys={keys} value={keys.includes(b) ? b : keys[1]} onChange={setB} />
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table">
          <thead>
            <tr>
              <th></th>
              <th>{A.label}</th>
              <th>{B.label}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([t, f]) => (
              <tr key={t}>
                <th style={{ textAlign: "left" }}>{t}</th>
                <td className={f(A) === f(B) ? undefined : "gp-bad"}>{f(A)}</td>
                <td className={f(A) === f(B) ? undefined : "gp-bad"}>{f(B)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {A === B ? "Those are the same group. Choose two different ones." : `${A.label} and ${B.label} differ in ${off.length} of ${rows.length} lines, so they are not isomorphic. One line is enough: ${off[0][0].replace("?", "")}, ${off[0][1](A)} against ${off[0][1](B)}.`} {A !== B && rows[0][1](A) === rows[0][1](B) ? "Being abelian does not separate them, but counting elements of each order does." : ""}
      </Readout>
    </Viz>
  );
}
