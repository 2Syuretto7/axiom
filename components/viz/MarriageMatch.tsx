"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

const N = 4;
const START = [
  [1, 0, 0, 0],
  [1, 1, 1, 0],
  [0, 0, 0, 1],
  [0, 0, 0, 1],
];

/** Largest matching by augmenting paths; returns the column matched to each row (or −1). */
function matching(A: number[][]): number[] {
  const rowOf = Array(N).fill(-1);
  const colOf = Array(N).fill(-1);
  const tryRow = (r: number, seen: boolean[]): boolean => {
    for (let c = 0; c < N; c++) {
      if (A[r][c] && !seen[c]) {
        seen[c] = true;
        if (rowOf[c] < 0 || tryRow(rowOf[c], seen)) {
          rowOf[c] = r;
          colOf[r] = c;
          return true;
        }
      }
    }
    return false;
  };
  for (let r = 0; r < N; r++) tryRow(r, Array(N).fill(false));
  return colOf;
}

/** Strang 8.4 (the marriage problem, Hall's condition, covering lines): the largest set of 1s in different rows and columns equals the fewest lines covering every 1. */
export function MarriageMatch() {
  const [A, setA] = useState(START);
  const colOf = matching(A);
  const size = colOf.filter((c) => c >= 0).length;
  // König: from unmatched rows, alternate along 1s to columns and back along matched pairs
  const zr = Array(N).fill(false);
  const zc = Array(N).fill(false);
  const stack = [...Array(N).keys()].filter((r) => colOf[r] < 0);
  stack.forEach((r) => (zr[r] = true));
  while (stack.length) {
    const r = stack.pop() as number;
    for (let c = 0; c < N; c++) {
      if (A[r][c] && !zc[c] && colOf[r] !== c) {
        zc[c] = true;
        const r2 = colOf.indexOf(c);
        if (r2 >= 0 && !zr[r2]) {
          zr[r2] = true;
          stack.push(r2);
        }
      }
    }
  }
  const coverRows = [...Array(N).keys()].filter((r) => !zr[r]);
  const coverCols = [...Array(N).keys()].filter((c) => zc[c]);
  // a Hall violation: the unmatched-reachable rows like only the reachable columns
  const hallRows = [...Array(N).keys()].filter((r) => zr[r]);
  const toggle = (r: number, c: number) =>
    setA((old) =>
      old.map((row, i) => row.map((v, j) => (i === r && j === c ? 1 - v : v))),
    );

  return (
    <Viz label="Marriages, matchings and covering lines">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `auto repeat(${N}, 44px)`,
          gap: 4,
          justifyContent: "center",
        }}
      >
        <div />
        {[...Array(N).keys()].map((c) => (
          <div
            key={c}
            style={{
              textAlign: "center",
              fontWeight: coverCols.includes(c) ? 700 : 400,
            }}
          >
            M{c + 1}
            {coverCols.includes(c) ? " │" : ""}
          </div>
        ))}
        {A.map((row, r) => (
          <div key={r} style={{ display: "contents" }}>
            <div
              style={{
                paddingRight: 6,
                alignSelf: "center",
                fontWeight: coverRows.includes(r) ? 700 : 400,
              }}
            >
              W{r + 1}
              {coverRows.includes(r) ? " ─" : ""}
            </div>
            {row.map((v, c) => {
              const matched = colOf[r] === c;
              const covered = coverRows.includes(r) || coverCols.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggle(r, c)}
                  aria-label={`woman ${r + 1} and man ${c + 1}: ${v ? "compatible" : "not compatible"}${matched ? ", matched" : ""}`}
                  style={{
                    height: 40,
                    border: "1px solid currentColor",
                    borderRadius: 6,
                    background: matched
                      ? "var(--success)"
                      : covered
                        ? "rgba(128,128,128,0.15)"
                        : "transparent",
                    color: matched ? "white" : "inherit",
                    fontWeight: matched ? 700 : 400,
                    cursor: "pointer",
                  }}
                >
                  {v}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <Readout>
        Click a cell to switch a pair between compatible (1) and not (0). The
        green 1s are a largest matching: {size}{" "}
        {size === 1 ? "marriage" : "marriages"}, in different rows and columns.
        The shaded lines (marked rows ─ and columns │),{" "}
        {coverRows.length + coverCols.length} of them, cover every 1, and no
        fewer lines could, because each line covers at most one green 1.{" "}
        {size === N
          ? "A complete matching exists: Hall's condition holds."
          : `A complete matching is impossible. Women ${hallRows.map((r) => r + 1).join(", ")} between them like only ${coverCols.length === 0 ? "no men" : `${coverCols.length === 1 ? "man" : "men"} ${coverCols.map((c) => c + 1).join(", ")}`}: ${hallRows.length} women, ${coverCols.length} ${coverCols.length === 1 ? "man" : "men"}, so Hall's condition fails.`}
      </Readout>
    </Viz>
  );
}
