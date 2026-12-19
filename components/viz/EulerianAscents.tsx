"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const MAX = 9;

function eulerTriangle(): number[][] {
  const T: number[][] = [[1]];
  for (let n = 1; n <= MAX; n++) {
    const row: number[] = [];
    for (let k = 0; k <= n; k++) {
      const same = k <= n - 1 ? T[n - 1][k] : 0;
      const below = k >= 1 && k - 1 <= n - 1 ? T[n - 1][k - 1] : 0;
      row.push((k + 1) * same + (n - k) * below);
    }
    T.push(row);
  }
  return T;
}

/** Permutations of {1..n} with exactly k ascents, written with < and > between neighbours. */
function withAscents(n: number, k: number): string[] {
  const out: string[] = [];
  const perm: number[] = [];
  const used: boolean[] = new Array(n + 1).fill(false);
  const go = () => {
    if (perm.length === n) {
      let asc = 0;
      for (let j = 0; j + 1 < n; j++) if (perm[j] < perm[j + 1]) asc++;
      if (asc !== k) return;
      let s = String(perm[0]);
      for (let j = 1; j < n; j++) s += (perm[j - 1] < perm[j] ? "<" : ">") + perm[j];
      out.push(s);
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

function binom(a: number, b: number): number {
  if (b < 0 || a < b) return 0;
  let r = 1;
  for (let i = 1; i <= b; i++) r = (r * (a - b + i)) / i;
  return Math.round(r);
}

/** Concrete Mathematics 6.2: Euler's triangle, its recurrence, the permutations it counts, and Worpitzky's identity. */
export function EulerianAscents() {
  const [n, setN] = useState(4);
  const [k, setK] = useState(2);
  const [x, setX] = useState(3);
  const kk = Math.min(k, Math.max(n - 1, 0));
  const T = eulerTriangle();
  const same = T[n - 1][kk] ?? 0;
  const below = kk >= 1 ? T[n - 1][kk - 1] : 0;
  const list = n <= 5 ? withAscents(n, kk) : [];
  const terms: string[] = [];
  let total = 0;
  for (let j = 0; j < n; j++) {
    const c = binom(x + j, n);
    total += T[n][j] * c;
    terms.push(`${T[n][j]}·${c}`);
  }
  return (
    <Viz label="Eulerian numbers">
      <Controls>
        <Stepper label="n" value={n} min={1} max={MAX} onChange={setN} />
        <Stepper label="k ascents" value={kk} min={0} max={Math.max(n - 1, 0)} onChange={setK} />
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
                const show = i === 0 ? j === 0 : j < i;
                const cls =
                  i === n && j === kk ? "hot" : i === n - 1 && (j === kk || j === kk - 1) ? "viz-cell mark" : "";
                return (
                  <td key={j} className={cls}>
                    {show ? row[j].toLocaleString("en-IN") : ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`<${n} ${kk}> = ${T[n][kk].toLocaleString("en-IN")} = ${kk + 1}·${same} + ${n - kk}·${below}. Insert ${n} into a permutation of 1..${n - 1}: it keeps the number of ascents in ${kk + 1} of the ${n} gaps (the front and each descent) and adds one in the other ${n - kk} gaps of a permutation with ${kk - 1} ascents (the end and each ascent).${
          list.length > 0 ? ` The permutations are: ${list.join(", ")}.` : " Choose n ≤ 5 to list the permutations."
        }`}
      </Readout>
      <Controls>
        <Stepper label="x" value={x} min={0} max={9} onChange={setX} />
      </Controls>
      <Readout>
        {`Worpitzky: ${x}^${n} = ${terms.join(" + ")} = ${total.toLocaleString("en-IN")}, using C(x + k, n) for k = 0, ..., ${n - 1}. Check: ${x}^${n} = ${Math.pow(x, n).toLocaleString("en-IN")}.`}
      </Readout>
    </Viz>
  );
}
