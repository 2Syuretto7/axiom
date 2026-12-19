"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const big = (x: number) => (x < 1e7 ? Math.round(x).toLocaleString("en-IN") : x.toExponential(3));

/** Rosen 8.3: the recursion tree of f(n) = a f(n/b) + n^d, level by level, with f(1) = 1. */
export function MasterTheorem() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const [d, setD] = useState(1);
  const [k, setK] = useState(6);
  const n = b ** k;
  const rows: { j: number; count: number; size: number; work: number }[] = [];
  for (let j = 0; j < k; j++) {
    const size = b ** (k - j);
    rows.push({ j, count: a ** j, size, work: a ** j * size ** d });
  }
  rows.push({ j: k, count: a ** k, size: 1, work: a ** k });
  let total = 0;
  let largest = 0;
  for (const r of rows) {
    total += r.work;
    largest = Math.max(largest, r.work);
  }
  const ratio = a / b ** d;
  const e = Math.log(a) / Math.log(b);
  const kase =
    ratio < 1
      ? `a < b^d (ratio ${ratio.toFixed(3)} < 1): the work shrinks geometrically down the tree, the top level dominates, and f(n) is O(n^d) = O(n^${d})`
      : ratio === 1
        ? `a = b^d (ratio 1): every level does the same work n^d, there are log_b n + 1 levels, and f(n) is O(n^d log n)`
        : `a > b^d (ratio ${ratio.toFixed(3)} > 1): the work grows geometrically down the tree, the leaves dominate, and f(n) is O(n^(log_b a)) = O(n^${e.toFixed(3)})`;
  return (
    <Viz label="the master theorem">
      <Controls>
        <Stepper label="a" value={a} min={1} max={9} onChange={setA} />
        <Stepper label="b" value={b} min={2} max={4} onChange={setB} />
        <Stepper label="d" value={d} min={0} max={3} onChange={setD} />
        <Stepper label="levels k" value={k} min={1} max={10} onChange={setK} />
      </Controls>
      <p className="mono-line">
        f(n) = {a}·f(n/{b}) + n{d === 0 ? "⁰" : d === 1 ? "" : d === 2 ? "²" : "³"}, f(1) = 1, n = {b}^{k} = {n.toLocaleString("en-IN")}
      </p>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>level j</th>
            <th>subproblems aʲ</th>
            <th>size n/bʲ</th>
            <th>work at this level</th>
            <th>share of total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.j}>
              <td>{r.j === k ? `${r.j} (leaves)` : r.j}</td>
              <td>{big(r.count)}</td>
              <td>{big(r.size)}</td>
              <td className={r.work === largest ? "hot" : ""}>{big(r.work)}</td>
              <td>{((100 * r.work) / total).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Total f(${n.toLocaleString("en-IN")}) = ${big(total)}. Level j has aʲ subproblems of size n/bʲ, each costing (n/bʲ)^d, so its work is n^d·(a/b^d)ʲ: the levels form a geometric progression with ratio a/b^d. Here ${kase}. For comparison, n^d = ${big(n ** d)}, n^d·log_b n = ${big(n ** d * k)} and n^(log_b a) = ${big(a ** k)}.`}
      </Readout>
    </Viz>
  );
}
