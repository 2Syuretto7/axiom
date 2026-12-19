"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

function binom(n: number, k: number): number {
  if (k < 0 || k > n || n < 0) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Stirling numbers of the second kind by the recurrence S(n, j) = j S(n − 1, j) + S(n − 1, j − 1). */
function stirling2(n: number, j: number): number {
  const t: number[][] = [[1]];
  for (let a = 1; a <= n; a++) {
    t.push([0]);
    for (let b = 1; b <= a; b++) t[a].push(b * (t[a - 1][b] ?? 0) + (t[a - 1][b - 1] ?? 0));
  }
  return t[n][j] ?? 0;
}

/** Partitions of n into exactly j positive parts: p(n, j) = p(n − 1, j − 1) + p(n − j, j). */
function partsExactly(n: number, j: number): number {
  if (n === 0 && j === 0) return 1;
  if (n <= 0 || j <= 0 || j > n) return 0;
  return partsExactly(n - 1, j - 1) + partsExactly(n - j, j);
}

function fact(m: number): number {
  let r = 1;
  for (let i = 2; i <= m; i++) r *= i;
  return r;
}

const fmt = (x: number) => x.toLocaleString("en-IN");

/** Rosen 6.5, distributing objects into boxes: the four cases side by side. */
export function BallsAndBoxes() {
  const [n, setN] = useState(4);
  const [k, setK] = useState(3);
  const [rule, setRule] = useState<"any" | "nonempty">("any");
  let sumS = 0;
  let sumP = 0;
  for (let j = 1; j <= k; j++) {
    sumS += stirling2(n, j);
    sumP += partsExactly(n, j);
  }
  const rows =
    rule === "any"
      ? [
          ["labelled", "labelled", k ** n, `k^n = ${k}^${n}`],
          ["identical", "labelled", binom(n + k - 1, k - 1), `C(n + k − 1, k − 1) = C(${n + k - 1}, ${k - 1})`],
          ["labelled", "identical", sumS, `S(n, 1) + ··· + S(n, k), set partitions into at most ${k} blocks`],
          ["identical", "identical", sumP, `partitions of ${n} into at most ${k} parts`],
        ]
      : [
          ["labelled", "labelled", fact(k) * stirling2(n, k), `k! S(n, k) = ${k}! · ${stirling2(n, k)}, onto functions`],
          ["identical", "labelled", binom(n - 1, k - 1), `C(n − 1, k − 1) = C(${n - 1}, ${k - 1})`],
          ["labelled", "identical", stirling2(n, k), `S(n, k) = S(${n}, ${k})`],
          ["identical", "identical", partsExactly(n, k), `partitions of ${n} into exactly ${k} parts`],
        ];
  return (
    <Viz label="n objects into k boxes">
      <Controls>
        <Stepper label="objects n" value={n} min={1} max={10} onChange={setN} />
        <Stepper label="boxes k" value={k} min={1} max={6} onChange={setK} />
        <Choice
          label="boxes"
          options={[
            { value: "any", label: "may be empty" },
            { value: "nonempty", label: "none empty" },
          ]}
          value={rule}
          onChange={setRule}
        />
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>objects</th>
            <th>boxes</th>
            <th>ways</th>
            <th>formula</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r[0]}-${r[1]}`}>
              <td>{r[0]}</td>
              <td>{r[1]}</td>
              <td className="hot">{fmt(r[2] as number)}</td>
              <td>{r[3]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Labelled objects into labelled boxes is the largest count, because nothing is identified. Making the objects identical keeps only how many go into each box; making the boxes identical keeps only which objects share a box. With ${n} objects and ${k} boxes, ${rule === "any" ? "any box may stay empty" : "every box must receive something"}. Rosen's Example 10 is n = 4, k = 3, boxes identical: 14 ways.`}
      </Readout>
    </Viz>
  );
}
