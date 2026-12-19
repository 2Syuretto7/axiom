"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { eliminate, qdiv, qmul, qstr, qsub, qzero, toQ, type Q, type QMatrix } from "./linalg";

const SYSTEMS = {
  strang: { m: [[2, 1, 1, 5], [4, -6, 0, -2], [-2, 7, 2, 9]], label: "Strang's example" },
  ps22: { m: [[2, 3, 0, 0], [4, 5, 1, 3], [2, -1, -3, 5]], label: "a second example" },
  swap: { m: [[1, 1, 1, 6], [2, 2, 5, 9], [4, 6, 8, 18]], label: "needs an exchange" },
  singular: { m: [[1, 1, 1, 6], [2, 2, 5, 9], [4, 4, 8, 18]], label: "singular" },
} as const;
type Key = keyof typeof SYSTEMS;

function backSubstitute(U: QMatrix): Q[] | null {
  const n = U.length;
  const x: Q[] = new Array(n);
  for (let i = n - 1; i >= 0; i--) {
    if (qzero(U[i][i])) return null;
    let s = U[i][n];
    for (let j = i + 1; j < n; j++) s = qsub(s, qmul(U[i][j], x[j]));
    x[i] = qdiv(s, U[i][i]);
  }
  return x;
}

/** Strang 1.3: forward elimination on the augmented matrix, one row operation at a time. */
export function EliminationSteps() {
  const [key, setKey] = useState<Key>("strang");
  const [k, setK] = useState(0);
  const { steps, U, pivots } = eliminate(toQ(SYSTEMS[key].m.map((r) => [...r])), 3);
  const step = steps[Math.min(k, steps.length - 1)];
  const done = k >= steps.length - 1;
  const x = done && pivots.length === 3 && pivots.every(([i, j]) => i === j) ? backSubstitute(U) : null;
  const cur = done ? Infinity : step.pivot ? step.pivot[0] : -1;
  const pivotCells = new Set(pivots.filter(([i]) => i <= cur).map(([i, j]) => `${i},${j}`));
  let note: string;
  if (!done) note = `Step ${k} of ${steps.length - 1}: ${k === 0 ? "the augmented matrix [A b]." : step.text + "."}`;
  else if (x) note = `Triangular. The pivots are ${pivots.map(([i, j]) => qstr(U[i][j])).join(", ")}. Back-substitution, bottom to top: (u, v, w) = (${x.map(qstr).join(", ")}).`;
  else {
    const bad = U.some((r) => r.slice(0, 3).every(qzero) && !qzero(r[3]));
    note = `Elimination stops with only ${pivots.length} pivots: no exchange can put a nonzero number in the missing pivot position. ${bad ? "A row reads 0 = (not 0), so there is no solution." : "The last equations agree, so there are infinitely many solutions."}`;
  }
  return (
    <Viz label="Forward elimination, step by step">
      <Controls>
        <Choice
          label="system"
          value={key}
          onChange={(v: Key) => {
            setKey(v);
            setK(0);
          }}
          options={(Object.keys(SYSTEMS) as Key[]).map((v) => ({ value: v, label: SYSTEMS[v].label }))}
        />
      </Controls>
      <Controls>
        <button type="button" className="choice-option" disabled={k === 0} onClick={() => setK(k - 1)}>
          Back
        </button>
        <button type="button" className="choice-option" disabled={done} onClick={() => setK(k + 1)}>
          Next step
        </button>
        <button type="button" className="choice-option" onClick={() => setK(0)}>
          Start again
        </button>
      </Controls>
      <table className="viz-table" style={{ margin: "0 auto" }}>
        <tbody>
          {step.matrix.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td
                  key={j}
                  className={pivotCells.has(`${i},${j}`) ? "hot" : undefined}
                  style={j === 3 ? { borderLeft: "2px solid currentColor", paddingLeft: 12 } : undefined}
                >
                  {qstr(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>{note}</Readout>
    </Viz>
  );
}
