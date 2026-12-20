"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "abbott" | "bartle" | "geo";
type Arr = { name: string; a: (i: number, j: number) => number; row: (i: number) => number; col: (j: number) => number; rows: string; cols: string; note: string };
const ARR: Record<Key, Arr> = {
  abbott: {
    name: "Abbott's array: −1 on the diagonal, 1/2^(j−i) to its right",
    a: (i, j) => (j > i ? 2 ** (i - j) : j === i ? -1 : 0),
    row: () => 0,
    col: (j) => -(2 ** (1 - j)),
    rows: "0",
    cols: "−2",
    note: "Every row sums to 0 but the column sums are −1, −1/2, −1/4, …, totalling −2. The array is not absolutely summable (each row has absolute sum 2), so the two orders may disagree, and they do. The square sums tend to −2.",
  },
  bartle: {
    name: "Bartle and Sherbert 9.1.16: +1 above the diagonal, −1 below",
    a: (i, j) => (i - j === 1 ? 1 : i - j === -1 ? -1 : 0),
    row: (i) => (i === 1 ? -1 : 0),
    col: (j) => (j === 1 ? 1 : 0),
    rows: "−1",
    cols: "1",
    note: "Only the entries next to the diagonal are non-zero: a(i, i − 1) = 1 and a(i, i + 1) = −1. Row 1 sums to −1 and every other row to 0; column 1 sums to 1 and every other column to 0. The square sums are all 0. Three different answers.",
  },
  geo: {
    name: "1/(2ⁱ3ʲ), absolutely summable",
    a: (i, j) => 1 / (2 ** i * 3 ** j),
    row: (i) => 1 / (2 ** i * 2),
    col: (j) => 1 / 3 ** j,
    rows: "1/2",
    cols: "1/2",
    note: "Every entry is positive and the iterated sum of absolute values converges, so by Abbott's Theorem 2.8.1 every method gives the same answer, (Σ 1/2ⁱ)(Σ 1/3ʲ) = 1 · 1/2.",
  },
};

/** Abbott 2.1 and 2.8: summing a doubly indexed array by rows, by columns and over squares. */
export function IteratedSums() {
  const [key, setKey] = useState<Key>("abbott");
  const [n, setN] = useState(5);
  const A = ARR[key];
  const idx = Array.from({ length: n }, (_, k) => k + 1);
  let square = 0;
  for (const i of idx) for (const j of idx) square += A.a(i, j);
  const show = (v: number) => (Number.isInteger(v) ? fmt(v) : fmt(v, 4));
  return (
    <Viz label="iterated sums of an array">
      <Controls>
        <Choice label="Array" value={key} onChange={setKey} options={(Object.keys(ARR) as Key[]).map((k) => ({ value: k, label: ARR[k].name }))} />
        <Stepper label="square size n" value={n} min={2} max={8} onChange={setN} />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table className="viz-table viz-table-tight">
          <thead>
            <tr>
              <th>i \ j</th>
              {idx.map((j) => (
                <th key={j}>{j}</th>
              ))}
              <th>⋯</th>
              <th>full row sum</th>
            </tr>
          </thead>
          <tbody>
            {idx.map((i) => (
              <tr key={i}>
                <th>{i}</th>
                {idx.map((j) => (
                  <td key={j}>{show(A.a(i, j))}</td>
                ))}
                <td>⋯</td>
                <td className="hot">{show(A.row(i))}</td>
              </tr>
            ))}
            <tr>
              <th>full column sum</th>
              {idx.map((j) => (
                <td key={j} className="hot">
                  {show(A.col(j))}
                </td>
              ))}
              <td />
              <td />
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mono-line">
        sum of row sums = {A.rows} · sum of column sums = {A.cols} · square sum s<sub>{n}{n}</sub> = {show(square)}
      </p>
      <Readout>{A.note}</Readout>
    </Viz>
  );
}
