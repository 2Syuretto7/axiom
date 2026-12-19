"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const NAMES = ["a", "b", "c", "d", "e"];
type Preset = { name: string; size: number; edges: [number, number][] };
const PRESETS: Record<string, Preset> = {
  example: { name: "Rosen, Example 8", size: 4, edges: [[0, 3], [1, 0], [1, 2], [2, 0], [2, 3], [3, 2]] },
  chain: { name: "a chain", size: 5, edges: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  cycle: { name: "a cycle", size: 4, edges: [[0, 1], [1, 2], [2, 3], [3, 0]] },
  exercise: { name: "exercise 26(a)", size: 5, edges: [[0, 2], [1, 3], [2, 0], [3, 1], [4, 3]] },
};

/** Rosen 9.4: Warshall's algorithm, W_k from W_(k−1) by w_ij := w_ij or (w_ik and w_kj). */
export function Warshall() {
  const [key, setKey] = useState("example");
  const [k, setK] = useState(0);
  const p = PRESETS[key];
  const n = p.size;
  const W: boolean[][][] = [];
  const W0 = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => p.edges.some(([a, b]) => a === i && b === j)));
  W.push(W0);
  for (let s = 1; s <= n; s++) {
    const prev = W[s - 1];
    W.push(prev.map((row, i) => row.map((v, j) => v || (prev[i][s - 1] && prev[s - 1][j]))));
  }
  const kk = Math.min(k, n);
  const cur = W[kk];
  const before = W[Math.max(kk - 1, 0)];
  const added: string[] = [];
  if (kk > 0) cur.forEach((row, i) => row.forEach((v, j) => v && !before[i][j] && added.push(`(${NAMES[i]}, ${NAMES[j]})`)));
  return (
    <Viz label="Warshall's algorithm">
      <Controls>
        <Choice
          label="relation"
          options={Object.entries(PRESETS).map(([value, q]) => ({ value, label: q.name }))}
          value={key}
          onChange={(v) => {
            setKey(v);
            setK(0);
          }}
        />
        <Stepper label="k" value={kk} min={0} max={n} onChange={setK} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>{`W${kk}`}</th>
            {NAMES.slice(0, n).map((x, j) => (
              <th key={x} className={kk > 0 && j === kk - 1 ? "hot" : ""}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cur.map((row, i) => (
            <tr key={i}>
              <th className={kk > 0 && i === kk - 1 ? "hot" : ""}>{NAMES[i]}</th>
              {row.map((v, j) => (
                <td key={j} className={v && kk > 0 && !before[i][j] ? "viz-cell mark" : ""}>
                  {v ? 1 : 0}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {kk === 0
          ? `W0 is the matrix of R: an entry is 1 when there is an arrow, a path with no interior vertices.`
          : `W${kk} allows ${NAMES.slice(0, kk).join(", ")} as interior vertices. An entry becomes 1 when row ${NAMES[kk - 1]} and column ${NAMES[kk - 1]} of W${kk - 1} both have 1s in the right places: i reaches ${NAMES[kk - 1]} and ${NAMES[kk - 1]} reaches j. New pairs: ${added.length ? added.join(", ") : "none"}.${
              kk === n ? ` W${n} is the matrix of the transitive closure.` : ""
            }`}
      </Readout>
    </Viz>
  );
}
