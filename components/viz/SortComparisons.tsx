"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Kind = "random" | "sorted" | "reversed";

function makeList(n: number, kind: Kind, seed: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i + 1);
  if (kind === "reversed") return a.reverse();
  if (kind === "sorted") return a;
  let s = seed * 2654435761 + 12345;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Comparisons of list elements, counted as in Rosen's pseudocode. */
function bubble(n: number): number {
  return (n * (n - 1)) / 2;
}
function insertion(list: number[]): number {
  const a = [...list];
  let c = 0;
  for (let j = 1; j < a.length; j++) {
    let i = 0;
    while (true) {
      c++;
      if (!(a[j] > a[i])) break;
      i++;
    }
    const m = a[j];
    for (let k = j; k > i; k--) a[k] = a[k - 1];
    a[i] = m;
  }
  return c;
}
function merge(list: number[]): number {
  let c = 0;
  const sort = (a: number[]): number[] => {
    if (a.length <= 1) return a;
    const mid = Math.ceil(a.length / 2);
    const l = sort(a.slice(0, mid));
    const r = sort(a.slice(mid));
    const out: number[] = [];
    let i = 0;
    let j = 0;
    while (i < l.length && j < r.length) {
      c++;
      if (l[i] <= r[j]) out.push(l[i++]);
      else out.push(r[j++]);
    }
    return out.concat(l.slice(i), r.slice(j));
  };
  sort(list);
  return c;
}

export function SortComparisons() {
  const [n, setN] = useState(50);
  const [kind, setKind] = useState<Kind>("random");
  const [seed, setSeed] = useState(1);
  const list = makeList(n, kind, seed);
  const rows = [
    { name: "bubble sort", c: bubble(n) },
    { name: "insertion sort", c: insertion(list) },
    { name: "merge sort", c: merge(list) },
  ];
  return (
    <Viz label="comparisons used by three sorting methods">
      <Controls>
        <Stepper label="n" value={n} min={2} max={400} step={2} onChange={setN} />
        <Choice
          label="input"
          value={kind}
          onChange={setKind}
          options={[
            { value: "random", label: "shuffled" },
            { value: "sorted", label: "already sorted" },
            { value: "reversed", label: "reversed" },
          ]}
        />
        <button type="button" className="viz-button" disabled={kind !== "random"} onClick={() => setSeed(seed + 1)}>
          Shuffle again
        </button>
      </Controls>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>method</th>
            <th>comparisons</th>
            <th>÷ n²/2</th>
            <th>÷ n lg n</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td>{r.name}</td>
              <td className="hot">{r.c.toLocaleString("en-IN")}</td>
              <td>{(r.c / ((n * n) / 2)).toFixed(3)}</td>
              <td>{(r.c / (n * Math.log2(n))).toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`For n = ${n}, n²/2 = ${((n * n) / 2).toLocaleString("en-IN")} and n lg n ≈ ${Math.round(n * Math.log2(n)).toLocaleString("en-IN")}. The bubble sort's count never depends on the input. The insertion sort (searching from the front, as in the lesson) is worst on sorted input and best on reversed input; on shuffled input it uses about n²/4. Merge sort stays between about ½ n lg n and n lg n whatever the input.`}
      </Readout>
    </Viz>
  );
}
