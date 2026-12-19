"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { q, qdiv, qmul, qstr, qsub, qzero, toQ, type Q } from "./linalg";

const MATS = {
  strang: { m: [[2, 1, 1], [4, -6, 0], [-2, 7, 2]], label: "Strang's A" },
  plus: { m: [[2, 1, 0], [1, 2, 1], [0, 1, 2]], label: "2, 1 tridiagonal" },
  swap: { m: [[0, 2], [2, 2]], label: "needs an exchange" },
  singular: { m: [[1, 2, 3], [2, 1, 4], [3, 3, 7]], label: "row 3 = row 1 + row 2" },
} as const;
type Key = keyof typeof MATS;

type Frame = { M: Q[][]; text: string; rows?: number[]; phase: string };

function frames(start: number[][]): { list: Frame[]; ok: boolean } {
  const n = start.length;
  const M = toQ(start).map((r, i) => [...r, ...r.map((_, j) => q(i === j ? 1 : 0))]);
  const snap = (text: string, phase: string, rows?: number[]): Frame => ({ M: M.map((r) => r.slice()), text, rows, phase });
  const list: Frame[] = [snap("Start with [A I]: A on the left, the identity on the right. Every row operation acts on whole rows of length " + 2 * n + ".", "start")];
  // Forward: zeros below the pivots.
  for (let j = 0; j < n; j++) {
    let p = j;
    while (p < n && qzero(M[p][j])) p++;
    if (p === n) {
      list.push(snap(`No pivot is available in column ${j + 1}: every entry from row ${j + 1} down is zero. A has fewer than ${n} pivots, so it has no inverse, and the right half can never become A⁻¹.`, "stuck", [j]));
      return { list, ok: false };
    }
    if (p !== j) {
      [M[p], M[j]] = [M[j], M[p]];
      list.push(snap(`Zero in pivot position ${j + 1}: exchange rows ${j + 1} and ${p + 1}, on both halves.`, "down", [j, p]));
    }
    for (let i = j + 1; i < n; i++) {
      if (qzero(M[i][j])) continue;
      const l = qdiv(M[i][j], M[j][j]);
      M[i] = M[i].map((x, c) => qsub(x, qmul(l, M[j][c])));
      list.push(snap(`Subtract ${qstr(l)} × row ${j + 1} from row ${i + 1}, to clear below pivot ${j + 1}.`, "down", [i, j]));
    }
  }
  list.push(snap("Forward elimination is finished: the left half is U. Now go upwards, clearing the entries above each pivot, starting from the last.", "mid"));
  // Backward: zeros above the pivots.
  for (let j = n - 1; j >= 0; j--) {
    for (let i = j - 1; i >= 0; i--) {
      if (qzero(M[i][j])) continue;
      const l = qdiv(M[i][j], M[j][j]);
      M[i] = M[i].map((x, c) => qsub(x, qmul(l, M[j][c])));
      list.push(snap(`Subtract ${qstr(l)} × row ${j + 1} from row ${i + 1}, to clear above pivot ${j + 1}.`, "up", [i, j]));
    }
  }
  const piv = M.map((r, i) => r[i]);
  for (let i = 0; i < n; i++) {
    const p = M[i][i];
    M[i] = M[i].map((x) => qdiv(x, p));
  }
  list.push(snap(`Divide each row by its pivot (${piv.map(qstr).join(", ")}). The left half is I, so the right half is A⁻¹.`, "done"));
  return { list, ok: true };
}

/** Strang 1.6 and Lay 2.2: row reduce [A I] to [I A⁻¹]. */
export function GaussJordan() {
  const [key, setKey] = useState<Key>("strang");
  const [k, setK] = useState(0);
  const { list } = frames(MATS[key].m.map((r) => [...r]));
  const f = list[Math.min(k, list.length - 1)];
  const n = f.M.length;
  const last = k >= list.length - 1;
  return (
    <Viz label="Gauss–Jordan: [A I] becomes [I A⁻¹]">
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
        <button type="button" className="choice-option" disabled={k === 0} onClick={() => setK(k - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={last} onClick={() => setK(k + 1)}>
          Next step
        </button>
        <span className="stepper-label">
          step {Math.min(k, list.length - 1)} of {list.length - 1}
        </span>
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {f.M.map((r, i) => (
            <tr key={i} className={f.rows && f.rows[0] === i ? "now" : undefined}>
              {r.map((x, j) => (
                <td
                  key={j}
                  style={{
                    borderLeft: j === n ? "2px solid currentColor" : undefined,
                    paddingLeft: j === n ? 12 : undefined,
                    fontWeight: j === i && f.phase !== "done" && f.phase !== "stuck" ? 600 : undefined,
                    opacity: j >= n && f.phase !== "done" ? 0.85 : 1,
                  }}
                >
                  {qstr(x)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mono-line">
        {f.phase === "done" ? "left: I · right: A⁻¹" : f.phase === "mid" ? "left: U · right: L⁻¹ (times P, if rows were exchanged)" : "left: A being reduced · right: the same operations applied to I"}
      </p>
      <Readout>{f.text}</Readout>
    </Viz>
  );
}
