"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { q, qdiv, qmul, qneg, qstr, qsub, qzero, toQ, type Q } from "./linalg";

const MATS = {
  basic: { m: [[1, 3, 3, 2], [2, 6, 9, 7], [-1, -3, 3, 4]], label: "Strang's 3 × 4" },
  worked: { m: [[1, 2, 3, 5], [2, 4, 8, 12], [3, 6, 7, 13]], label: "rank 2, 3 × 4" },
  wide: { m: [[1, 2, 2, 4, 6], [1, 2, 3, 6, 9], [0, 0, 1, 2, 3]], label: "3 × 5" },
  tall: { m: [[1, 2], [3, 8], [2, 3], [1, 4]], label: "4 × 2" },
} as const;
type Key = keyof typeof MATS;

type Frame = { M: Q[][]; text: string; row?: number; col?: number; stage: "U" | "R" | "start" | "mid" };

function frames(start: number[][]) {
  const M = toQ(start);
  const m = M.length;
  const n = M[0].length;
  const snap = (text: string, stage: Frame["stage"], row?: number, col?: number): Frame => ({ M: M.map((r) => r.slice()), text, stage, row, col });
  const list: Frame[] = [snap("Start with A. Elimination works column by column, as in unit 2, but now a column with no pivot is simply skipped.", "start")];
  const pivots: [number, number][] = [];
  let r = 0;
  for (let c = 0; c < n && r < m; c++) {
    let p = r;
    while (p < m && qzero(M[p][c])) p++;
    if (p === m) {
      list.push(snap(`Column ${c + 1} has no nonzero entry from row ${r + 1} down. No pivot here: x${c + 1} will be a free variable. Move on to column ${c + 2 <= n ? c + 2 : "…"}.`, "U", r, c));
      continue;
    }
    if (p !== r) {
      [M[p], M[r]] = [M[r], M[p]];
      list.push(snap(`Exchange rows ${r + 1} and ${p + 1} to bring a nonzero entry into the pivot position.`, "U", r, c));
    }
    let any = false;
    for (let i = r + 1; i < m; i++) {
      if (qzero(M[i][c])) continue;
      const l = qdiv(M[i][c], M[r][c]);
      M[i] = M[i].map((x, j) => qsub(x, qmul(l, M[r][j])));
      any = true;
    }
    pivots.push([r, c]);
    list.push(snap(`Pivot ${qstr(M[r][c])} in row ${r + 1}, column ${c + 1}.${any ? ` Clear the entries below it.` : " Nothing below it to clear."}`, "U", r, c));
    r++;
  }
  list.push(snap(`Echelon form U: the pivots make a staircase, and ${m - pivots.length} row${m - pivots.length === 1 ? " is" : "s are"} zero. Now go further: divide each pivot row by its pivot and clear above the pivots.`, "mid"));
  for (let k = pivots.length - 1; k >= 0; k--) {
    const [i, c] = pivots[k];
    const p = M[i][c];
    M[i] = M[i].map((x) => qdiv(x, p));
    for (let t = 0; t < i; t++) {
      if (qzero(M[t][c])) continue;
      const l = M[t][c];
      M[t] = M[t].map((x, j) => qsub(x, qmul(l, M[i][j])));
    }
    list.push(snap(`Make pivot ${k + 1} equal to 1 and clear the entries above it.`, "R", i, c));
  }
  return { list, pivots, R: M, n };
}

/** Strang 2.2, Lay 1.2 and Treil 2.2: A → U → R, pivot and free columns, and the special solutions. */
export function RrefSpecial() {
  const [key, setKey] = useState<Key>("basic");
  const [k, setK] = useState(0);
  const { list, pivots, R, n } = frames(MATS[key].m.map((r) => [...r]));
  const idx = Math.min(k, list.length - 1);
  const f = list[idx];
  const done = idx === list.length - 1;
  const pivotCols = pivots.map(([, c]) => c);
  const free = Array.from({ length: n }, (_, j) => j).filter((j) => !pivotCols.includes(j));
  const special = free.map((fc) => {
    const x: Q[] = Array.from({ length: n }, () => q(0));
    x[fc] = q(1);
    pivots.forEach(([i, c]) => {
      x[c] = qneg(R[i][fc]);
    });
    return x;
  });
  return (
    <Viz label="Echelon form, reduced form and the special solutions">
      <Controls>
        <Choice
          label="matrix"
          value={key}
          onChange={(v: Key) => {
            setKey(v);
            setK(0);
          }}
          options={(Object.keys(MATS) as Key[]).map((v) => ({ value: v, label: MATS[v].label }))}
        />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" disabled={idx === 0} onClick={() => setK(idx - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={done} onClick={() => setK(idx + 1)}>
          Next step
        </button>
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            {Array.from({ length: n }, (_, j) => (
              <th key={j} style={{ textAlign: "center" }}>
                {done ? (pivotCols.includes(j) ? "pivot" : "free") : `x${j + 1}`}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {f.M.map((r, i) => (
            <tr key={i} className={f.row === i ? "now" : undefined}>
              {r.map((x, j) => (
                <td
                  key={j}
                  className={f.col === j && f.row === i ? "hot" : undefined}
                  style={{ textAlign: "center", fontWeight: done && pivots.some(([pi, pc]) => pi === i && pc === j) ? 700 : undefined, opacity: done && !pivotCols.includes(j) ? 0.75 : 1 }}
                >
                  {qstr(x)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {done ? (
        <p className="mono-line">
          rank r = {pivots.length} · {free.length} free variable{free.length === 1 ? "" : "s"}
          <br />
          {special.length === 0
            ? "no special solutions: N(A) = {0}"
            : special.map((x, i) => (
                <span key={i}>
                  s{i + 1} = ({x.map(qstr).join(", ")}){i < special.length - 1 ? " · " : ""}
                </span>
              ))}
        </p>
      ) : null}
      <Readout>
        {done
          ? special.length === 0
            ? "R has a pivot in every column, so there are no free variables, and Ax = 0 has only the solution x = 0."
            : `This is R, the reduced row echelon form. Each free variable gives one special solution: set it to 1 and the other free variables to 0, then read the pivot variables from R with the signs reversed. Every solution of Ax = 0 is a combination of ${special.map((_, i) => `s${i + 1}`).join(" and ")}.`
          : f.text}
      </Readout>
    </Viz>
  );
}
