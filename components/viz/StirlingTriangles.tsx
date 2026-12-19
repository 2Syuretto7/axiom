"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Kind = "subset" | "cycle";
const MAX = 9;

function triangle(kind: Kind): number[][] {
  const T: number[][] = [[1]];
  for (let n = 1; n <= MAX; n++) {
    const row: number[] = [];
    for (let k = 0; k <= n; k++) {
      const up = k <= n - 1 ? T[n - 1][k] : 0;
      const diag = k >= 1 ? T[n - 1][k - 1] : 0;
      row.push((kind === "subset" ? k : n - 1) * up + diag);
    }
    T.push(row);
  }
  return T;
}

/** Set partitions of {1..n} into k blocks, as strings like {1,2}{3}. */
function partitions(n: number, k: number): string[] {
  const out: string[] = [];
  const blocks: number[][] = [];
  const go = (i: number) => {
    if (out.length > 40) return;
    if (i > n) {
      if (blocks.length === k) out.push(blocks.map((b) => `{${b.join(",")}}`).join(" "));
      return;
    }
    for (const b of blocks) {
      b.push(i);
      go(i + 1);
      b.pop();
    }
    if (blocks.length < k) {
      blocks.push([i]);
      go(i + 1);
      blocks.pop();
    }
  };
  go(1);
  return out;
}

/** Permutations of {1..n} with k cycles, in cycle notation with each cycle led by its smallest element. */
function cycles(n: number, k: number): string[] {
  const out: string[] = [];
  const perm: number[] = [];
  const used = new Array(n + 1).fill(false);
  const go = () => {
    if (out.length > 40) return;
    if (perm.length === n) {
      const seen = new Array(n + 1).fill(false);
      const cyc: number[][] = [];
      for (let s = 1; s <= n; s++) {
        if (seen[s]) continue;
        const c: number[] = [];
        let x = s;
        while (!seen[x]) {
          seen[x] = true;
          c.push(x);
          x = perm[x - 1];
        }
        cyc.push(c);
      }
      if (cyc.length === k) out.push(cyc.map((c) => `[${c.join(",")}]`).join(" "));
      return;
    }
    for (let v = 1; v <= n; v++) {
      if (used[v]) continue;
      used[v] = true;
      perm.push(v);
      go();
      perm.pop();
      used[v] = false;
    }
  };
  go();
  return out;
}

/** Concrete Mathematics 6.1: Stirling's triangles for subsets and for cycles, with their recurrences. */
export function StirlingTriangles() {
  const [kind, setKind] = useState<Kind>("subset");
  const [n, setN] = useState(4);
  const [k, setK] = useState(2);
  const kk = Math.min(k, n);
  const T = triangle(kind);
  const list = n <= 5 ? (kind === "subset" ? partitions(n, kk) : cycles(n, kk)) : [];
  const mult = kind === "subset" ? kk : n - 1;
  const up = kk <= n - 1 ? T[n - 1][kk] : 0;
  const diag = kk >= 1 && n >= 1 ? T[n - 1][kk - 1] : 0;
  const sym = kind === "subset" ? "{n k}" : "[n k]";
  return (
    <Viz label="Stirling numbers">
      <Controls>
        <Choice
          label="kind"
          options={[
            { value: "subset", label: "subsets {n k}" },
            { value: "cycle", label: "cycles [n k]" },
          ]}
          value={kind}
          onChange={setKind}
        />
      </Controls>
      <Controls>
        <Stepper label="n" value={n} min={1} max={MAX} onChange={setN} />
        <Stepper label="k" value={kk} min={0} max={n} onChange={setK} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>n \ k</th>
            {T.map((_, j) => (
              <th key={j}>{j}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {T.map((row, i) => (
            <tr key={i}>
              <th>{i}</th>
              {T.map((_, j) => {
                const v = j <= i ? row[j] : null;
                const cls =
                  i === n && j === kk ? "hot" : i === n - 1 && (j === kk || j === kk - 1) ? "viz-cell mark" : "";
                return (
                  <td key={j} className={cls}>
                    {v === null ? "" : v.toLocaleString("en-IN")}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`${sym} with n = ${n}, k = ${kk} is ${T[n][kk].toLocaleString("en-IN")} = ${mult}·${up} + ${diag}. The last element either forms a ${kind === "subset" ? "block" : "cycle"} by itself (${diag} ways, the entry diagonally above) or joins one of the ${
          kind === "subset" ? `k = ${kk} blocks` : `n − 1 = ${n - 1} positions after an element`
        } of an arrangement of the first n − 1 elements (${mult} × ${up}).${
          list.length > 0 && list.length <= 40 ? ` They are: ${list.join("; ")}.` : n <= 5 ? (list.length > 40 ? " There are too many to list here." : "") : " Choose n ≤ 5 to list them."
        }`}
      </Readout>
    </Viz>
  );
}
