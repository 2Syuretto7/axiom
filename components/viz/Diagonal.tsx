"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Mode = "sets" | "digits";

const N = 7;

const START_SETS: boolean[][] = [
  [false, true, false, true, false, true, false],
  [true, true, true, true, true, true, true],
  [false, false, false, false, false, false, false],
  [true, false, true, true, false, true, false],
  [false, true, true, false, true, false, false],
  [true, true, false, false, false, true, true],
  [false, false, true, false, true, false, true],
];

/** Hammack's table in section 14.1: decimal digits after the point of f(1), ..., f(7). */
const START_DIGITS: number[][] = [
  [4, 0, 0, 0, 0, 0, 0],
  [5, 0, 0, 6, 0, 7, 0],
  [5, 0, 5, 0, 0, 9, 4],
  [5, 0, 7, 0, 4, 0, 0],
  [9, 0, 0, 2, 6, 0, 0],
  [8, 2, 8, 0, 9, 5, 8],
  [5, 0, 5, 0, 5, 5, 5],
];
const WHOLE = [0, 8, 7, 5, 6, 6, 6];

/** Cantor's diagonal argument: whatever list you write down, the diagonal row built from it is missing. */
export function Diagonal() {
  const [mode, setMode] = useState<Mode>("sets");
  const [sets, setSets] = useState(START_SETS);
  const [digits, setDigits] = useState(START_DIGITS);

  const flip = (r: number, c: number) => {
    if (mode === "sets") setSets(sets.map((row, i) => (i === r ? row.map((v, j) => (j === c ? !v : v)) : row)));
    else setDigits(digits.map((row, i) => (i === r ? row.map((v, j) => (j === c ? (v + 1) % 10 : v)) : row)));
  };

  const dRow = mode === "sets" ? sets.map((row, k) => !row[k]) : digits.map((row, k) => (row[k] === 0 ? 1 : 0));
  const show = (v: boolean | number) => (typeof v === "boolean" ? (v ? "yes" : "no") : String(v));

  return (
    <Viz>
      <Controls>
        <Choice
          label="Version"
          value={mode}
          onChange={setMode}
          options={[
            { value: "sets", label: "Subsets of Z⁺" },
            { value: "digits", label: "Decimals" },
          ]}
        />
      </Controls>
      <div style={{ overflowX: "auto" }}>
        <table className="rc-table pr-table dg-table">
          <thead>
            <tr>
              <th scope="col">{mode === "sets" ? "is n in?" : "place n"}</th>
              {Array.from({ length: N }, (_, c) => (
                <th key={c} scope="col">
                  {c + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: N }, (_, r) => (
              <tr key={r}>
                <th scope="row">{mode === "sets" ? `f(${r + 1})` : `f(${r + 1}) = ${WHOLE[r]}.`}</th>
                {Array.from({ length: N }, (_, c) => {
                  const v = mode === "sets" ? sets[r][c] : digits[r][c];
                  return (
                    <td key={c} className={r === c ? "dg-diag" : undefined}>
                      <button type="button" className="dg-cell" aria-label={`Change row ${r + 1}, column ${c + 1}`} onClick={() => flip(r, c)}>
                        {show(v)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr className="dg-new">
              <th scope="row">{mode === "sets" ? "D" : "b = 0."}</th>
              {dRow.map((v, c) => (
                <td key={c}>{show(v)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {mode === "sets"
          ? "Row m lists, for each n, whether n ∈ f(m). D = {n | n ∉ f(n)} is built by reading the boxed diagonal and reversing every answer, so D disagrees with row n in column n, for every n. Tap any cell to change the list: D changes too, and it is still missing from the list."
          : "Hammack's rule: the nth decimal place of b is 1 if the nth decimal place of f(n) is 0, and 0 otherwise. So b differs from f(n) in the nth place, for every n. Tap a cell to change a digit; b changes, and is still missing."}
      </Readout>
    </Viz>
  );
}
