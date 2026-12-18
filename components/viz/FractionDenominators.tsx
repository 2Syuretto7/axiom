"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** Reduce the fractions 1/n, 2/n, …, n/n to lowest terms: each divisor d of n appears as a denominator exactly φ(d) times, so Σ φ(d) = n. */
export function FractionDenominators() {
  const [n, setN] = useState(12);
  const groups = new Map<number, string[]>();
  for (let k = 1; k <= n; k++) {
    const g = gcd(k, n);
    const d = n / g;
    const list = groups.get(d) ?? [];
    list.push(`${k / g}/${d}`);
    groups.set(d, list);
  }
  const ds = [...groups.keys()].sort((x, y) => x - y);
  return (
    <Viz label="Gauss's identity Σ φ(d) = n">
      <Controls>
        <Stepper label="n" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <div className="viz-table viz-table-tight" style={{ overflowX: "auto" }}>
        <table>
          <thead>
            <tr>
              <th>d</th>
              <th>fractions k/{n} with denominator d in lowest terms</th>
              <th>count = φ(d)</th>
            </tr>
          </thead>
          <tbody>
            {ds.map((d) => (
              <tr key={d}>
                <td>{d}</td>
                <td style={{ textAlign: "left" }}>{groups.get(d)!.join("  ")}</td>
                <td className="hot">{groups.get(d)!.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`Each of the ${n} fractions k/${n} reduces to a unique a/d with d | ${n} and gcd(a, d) = 1, and every such a/d with 1 ≤ a ≤ d occurs. So the counts, which are φ(d) for the divisors d = ${ds.join(", ")}, add up to ${n}: ${ds.map((d) => groups.get(d)!.length).join(" + ")} = ${n}.`}
      </Readout>
    </Viz>
  );
}
