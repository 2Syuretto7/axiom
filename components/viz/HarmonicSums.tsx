"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz, gcd } from "./parts";

type Q = [number, number];
const red = ([p, q]: Q): Q => {
  const g = gcd(p, q) || 1;
  return q < 0 ? [-p / g, -q / g] : [p / g, q / g];
};
const add = (a: Q, b: Q): Q => red([a[0] * b[1] + b[0] * a[1], a[1] * b[1]]);
const mul = (a: Q, b: Q): Q => red([a[0] * b[0], a[1] * b[1]]);
const show = ([p, q]: Q) => (q === 1 ? String(p) : `${p}/${q}`);

function binom(a: number, b: number): number {
  if (b < 0 || a < b) return 0;
  let r = 1;
  for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i;
  return Math.round(r);
}

type Kind = "binomial" | "over-k";

/** Concrete Mathematics 6.4: sums of harmonic numbers, added term by term and compared with the closed forms. */
export function HarmonicSums() {
  const [kind, setKind] = useState<Kind>("binomial");
  const [nRaw, setN] = useState(5);
  const [m, setM] = useState(1);
  const maxN = kind === "binomial" ? 12 : 8;
  const n = Math.min(nRaw, maxN);
  const H: Q[] = [[0, 1]];
  const H2: Q[] = [[0, 1]];
  for (let k = 1; k <= 12; k++) {
    H.push(add(H[k - 1], [1, k]));
    H2.push(add(H2[k - 1], [1, k * k]));
  }
  const rows: { k: number; term: Q; total: Q }[] = [];
  let total: Q = [0, 1];
  if (kind === "binomial") {
    for (let k = 0; k < n; k++) {
      const term = mul([binom(k, m), 1], H[k]);
      total = add(total, term);
      rows.push({ k, term, total });
    }
  } else {
    for (let k = 1; k <= n; k++) {
      const term = mul(H[k], [1, k]);
      total = add(total, term);
      rows.push({ k, term, total });
    }
  }
  const closed: Q =
    kind === "binomial"
      ? mul([binom(n, m + 1), 1], add(H[n], [-1, m + 1]))
      : mul([1, 2], add(mul(H[n], H[n]), H2[n]));
  return (
    <Viz label="Harmonic summation">
      <Controls>
        <Choice
          label="sum"
          options={[
            { value: "binomial", label: "Σ C(k, m) H_k, 0 ≤ k < n" },
            { value: "over-k", label: "Σ H_k / k, 1 ≤ k ≤ n" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </Controls>
      <Controls>
        <Stepper label="n" value={n} min={1} max={maxN} onChange={setN} />
        {kind === "binomial" ? <Stepper label="m" value={m} min={0} max={4} onChange={setM} /> : null}
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>k</th>
            <th>H_k</th>
            <th>term</th>
            <th>running total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k}>
              <td>{r.k}</td>
              <td>{show(H[r.k])}</td>
              <td>{show(r.term)}</td>
              <td className={r === rows[rows.length - 1] ? "hot" : ""}>{show(r.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {kind === "binomial"
          ? `Summation by parts: Σ C(k, ${m}) H_k = C(n, ${m + 1})(H_n − 1/${m + 1}) = ${binom(n, m + 1)} × (${show(H[n])} − 1/${m + 1}) = ${show(closed)}. Term by term: ${show(total)}.`
          : `Splitting the double sum: Σ H_k / k = (H_n² + H_n^(2)) / 2 = (${show(mul(H[n], H[n]))} + ${show(H2[n])}) / 2 = ${show(closed)}. Term by term: ${show(total)}.`}
      </Readout>
    </Viz>
  );
}
