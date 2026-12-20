"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "recip" | "cf" | "cubic" | "cos";
type Map = { name: string; g: (x: number) => number; x1: number; C: number; Cnote: string; limit: number; lname: string };
const MAPS: Record<Key, Map> = {
  recip: { name: "xₙ₊₁ = 1/(2 + xₙ), x₁ = 1", g: (x) => 1 / (2 + x), x1: 1, C: 1 / 4, Cnote: "|xₙ₊₂ − xₙ₊₁| = |xₙ₊₁ − xₙ| / ((2 + xₙ₊₁)(2 + xₙ)) ≤ |xₙ₊₁ − xₙ| / 4 since all terms are positive", limit: Math.SQRT2 - 1, lname: "√2 − 1" },
  cf: { name: "xₙ₊₁ = 2 + 1/xₙ, x₁ = 2", g: (x) => 2 + 1 / x, x1: 2, C: 1 / 4, Cnote: "all terms are at least 2, so |1/xₙ₊₁ − 1/xₙ| = |xₙ₊₁ − xₙ| / (xₙ₊₁xₙ) ≤ |xₙ₊₁ − xₙ| / 4", limit: 1 + Math.SQRT2, lname: "1 + √2" },
  cubic: { name: "xₙ₊₁ = (xₙ³ + 1)/5, x₁ = 0", g: (x) => (x * x * x + 1) / 5, x1: 0, C: 3 / 5, Cnote: "for terms in [0, 1], |a³ − b³| = |a − b|(a² + ab + b²) ≤ 3|a − b|, so C = 3/5", limit: 0.20163967572340463, lname: "the root of x³ − 5x + 1 in (0, 1)" },
  cos: { name: "xₙ₊₁ = cos xₙ, x₁ = 1", g: Math.cos, x1: 1, C: Math.sin(1), Cnote: "all terms after the first lie in [cos 1, 1], where |sin| ≤ sin 1 ≈ 0.841, so the mean value theorem gives C = sin 1", limit: 0.7390851332151607, lname: "the solution of cos x = x" },
};

/** Bartle and Sherbert 3.5.8 and 3.5.9: a contractive sequence converges, with an error bound known in advance. */
export function ContractiveSteps() {
  const [key, setKey] = useState<Key>("recip");
  const [n, setN] = useState(8);
  const M = MAPS[key];
  const xs: number[] = [M.x1];
  for (let i = 1; i < n + 1; i++) xs.push(M.g(xs[i - 1]));
  const d1 = Math.abs(xs[1] - xs[0]);
  const rows = xs.slice(0, n).map((x, i) => {
    const k = i + 1;
    const step = Math.abs(xs[i + 1] - x);
    const bound = (Math.pow(M.C, k - 1) / (1 - M.C)) * d1;
    return { k, x, step, err: Math.abs(x - M.limit), bound };
  });
  return (
    <Viz label="contractive sequences">
      <Controls>
        <Choice label="Sequence" value={key} onChange={setKey} options={(Object.keys(MAPS) as Key[]).map((k) => ({ value: k, label: MAPS[k].name }))} />
        <Stepper label="terms" value={n} min={2} max={16} onChange={setN} />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>n</th>
              <th>xₙ</th>
              <th>|xₙ₊₁ − xₙ|</th>
              <th>true error</th>
              <th>bound Cⁿ⁻¹|x₂ − x₁|/(1 − C)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.k}>
                <td>{r.k}</td>
                <td>{r.x.toFixed(8)}</td>
                <td>{r.step.toExponential(2)}</td>
                <td>{r.err.toExponential(2)}</td>
                <td className={r.err <= r.bound + 1e-15 ? undefined : "hot"}>{r.bound.toExponential(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        {`Contraction constant C = ${fmt(M.C, 3)}: ${M.Cnote}. Each step is at most C times the previous one, so the steps shrink geometrically, the sequence is Cauchy, and it converges, here to ${M.lname} ≈ ${fmt(M.limit, 8)}. The last column is the error bound of Bartle and Sherbert 3.5.9, computed from the first two terms alone; the true error always sits below it, usually well below, since C is a worst case.`}
      </Readout>
    </Viz>
  );
}
