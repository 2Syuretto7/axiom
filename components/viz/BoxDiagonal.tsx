"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { fmt } from "./plot";

const SIZE = 6;
/** A list of positive sequences and the box, built from the diagonal, that none of them enters. */
export function BoxDiagonal() {
  const [rows, setRows] = useState<number[][]>(Array.from({ length: SIZE }, (_, r) => Array.from({ length: SIZE }, () => 1 / (r + 1))));
  const halve = (r: number, c: number) => setRows(rows.map((row, i) => (i === r ? row.map((v, j) => (j === c ? (v < 0.002 ? 1 : v / 2) : v)) : row)));
  const show = (v: number) => (v >= 0.1 ? fmt(v, 2) : fmt(v, 3));
  return (
    <Viz label="a box that no sequence of the list enters">
      <div style={{ overflowX: "auto" }}>
        <table className="rc-table pr-table dg-table">
          <thead><tr><th scope="col">coordinate</th>{rows.map((_, c) => <th key={c} scope="col">{c + 1}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                <th scope="row">a({r + 1})</th>
                {row.map((v, c) => (
                  <td key={c} className={r === c ? "dg-diag" : undefined}><button type="button" className="dg-cell" aria-label={`Halve coordinate ${c + 1} of sequence ${r + 1}`} onClick={() => halve(r, c)}>{show(v)}</button></td>
                ))}
              </tr>
            ))}
            <tr className="dg-new"><th scope="row">box side</th>{rows.map((row, i) => <td key={i}>±{show(row[i])}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <Readout>Every click halves a number, so you can bring the sequences as near to 0 as you like. The box has the open interval (−d, d) at place n, where d is the nth coordinate of the nth sequence. So sequence n leaves the box at place n, whatever you do. The box is a neighbourhood of 0 in the box topology, and no sequence of the list is in it.</Readout>
    </Viz>
  );
}
