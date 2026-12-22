"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type P, deg, factorDegrees, gcdP, deriv, isPrime, red } from "./gfp";
import { polyString } from "./poly";

const S5: Record<string, number> = { "1,1,1,1,1": 1, "1,1,1,2": 10, "1,2,2": 15, "1,1,3": 20, "2,3": 20, "1,4": 30, "5": 24 };
const pick = (t: Record<string, number>, keys: string[]) => Object.fromEntries(keys.map((k) => [k, t[k]]));
const EX: { f: P; name: string; order: number; group: Record<string, number> }[] = [
  { f: [-1, -1, 0, 0, 0, 1], name: "S₅", order: 120, group: S5 },
  { f: [16, 20, 0, 0, 0, 1], name: "A₅", order: 60, group: pick(S5, ["1,1,1,1,1", "1,2,2", "1,1,3", "5"]) },
  { f: [12, 15, 0, 0, 0, 1], name: "F₂₀", order: 20, group: { "1,1,1,1,1": 1, "1,2,2": 5, "1,4": 10, "5": 4 } },
  { f: [12, -5, 0, 0, 0, 1], name: "D₅", order: 10, group: { "1,1,1,1,1": 1, "1,2,2": 5, "5": 4 } },
  { f: [1, 3, -3, -4, 1, 1], name: "C₅", order: 5, group: { "1,1,1,1,1": 1, "5": 4 } },
  { f: [22, -56, 0, 56, 0, -14, 0, 1], name: "F₂₁", order: 21, group: { "1,1,1,1,1,1,1": 1, "1,3,3": 14, "7": 6 } },
  { f: [3, -7, 0, 0, 0, 0, 0, 1], name: "GL₃(𝔽₂)", order: 168, group: { "1,1,1,1,1,1,1": 1, "1,1,1,2,2": 21, "1,3,3": 56, "1,2,4": 42, "7": 48 } },
];
const BOUNDS = ["50", "200", "500", "1500"] as const;

/** Dummit and Foote 14.8: count the factor degrees of f modulo many primes and compare with a group. */
export function CycleTypeTally() {
  const [i, setI] = useState("0");
  const [bound, setBound] = useState<(typeof BOUNDS)[number]>("50");
  const ex = EX[Number(i)];
  const { count, total, bad } = useMemo(() => {
    const count: Record<string, number> = {};
    const bad: number[] = [];
    let total = 0;
    for (let p = 2; p <= Number(bound); p++) {
      if (!isPrime(p)) continue;
      const g = red(ex.f, p);
      if (deg(gcdP(g, deriv(g, p), p)) > 0) {
        bad.push(p);
        continue;
      }
      const k = factorDegrees(g, p).sort((a, b) => a - b).join(",");
      count[k] = (count[k] ?? 0) + 1;
      total++;
    }
    return { count, total, bad };
  }, [ex, bound]);
  const types = [...new Set([...Object.keys(ex.group), ...Object.keys(count)])];
  const pc = (v: number) => `${(100 * v).toFixed(1)} %`;
  return (
    <Viz label="cycle types from factorisations">
      <Controls>
        <Choice label="polynomial" value={i} options={EX.map((e, k) => ({ value: String(k), label: polyString(e.f) }))} onChange={setI} />
        <Choice label="primes up to" value={bound} options={BOUNDS.map((b) => ({ value: b, label: `p ≤ ${b}` }))} onChange={setBound} />
      </Controls>
      <div style={{ display: "grid", justifyItems: "center", overflowX: "auto" }}>
        <table className="viz-table viz-table-tight" style={{ width: "auto" }}>
          <thead>
            <tr>
              <th>type</th>
              <th>primes</th>
              <th>share</th>
              <th></th>
              <th>share in {ex.name}</th>
            </tr>
          </thead>
          <tbody>
            {types.map((t) => {
              const a = (count[t] ?? 0) / total;
              const b = (ex.group[t] ?? 0) / ex.order;
              return (
                <tr key={t}>
                  <td>({t.split(",").join(", ")})</td>
                  <td>{count[t] ?? 0}</td>
                  <td>{pc(a)}</td>
                  <td>
                    <svg width={170} height={18} role="img" aria-label={`share ${pc(a)}, expected ${pc(b)}`}>
                      <rect x={0} y={4} width={(a * 200).toFixed(1)} height={10} fill="var(--link)" fillOpacity={0.6} />
                      <line x1={(b * 200).toFixed(1)} x2={(b * 200).toFixed(1)} y1={0} y2={18} stroke="var(--error)" strokeWidth={2} />
                    </svg>
                  </td>
                  <td>{pc(b)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Readout>
        {total} primes counted{bad.length ? `, left out because they divide D: ${bad.join(", ")}` : ""}. Bars: what the primes show. Red marks: the share of each type in {ex.name}, a group with {ex.order} elements.
      </Readout>
    </Viz>
  );
}
