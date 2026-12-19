"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

const LISTS = {
  rosen: [8, 2, 4, 6, 9, 7, 10, 1, 5, 3],
  ex44: [4, 3, 2, 5, 1, 8, 7, 6],
  rev: [9, 8, 7, 6, 5, 4, 3, 2, 1],
} as const;
type L = keyof typeof LISTS;

function merge(a: number[], b: number[]): { out: number[]; c: number } {
  const out: number[] = [];
  let i = 0;
  let j = 0;
  let c = 0;
  while (i < a.length && j < b.length) {
    c++;
    if (a[i] <= b[j]) out.push(a[i++]);
    else out.push(b[j++]);
  }
  return { out: out.concat(a.slice(i), b.slice(j)), c };
}

/** Rows of the merge sort: the splitting levels going down, then the merging levels coming back up. */
function rows(list: readonly number[]): { label: string; groups: number[][]; c: number }[] {
  const down: number[][][] = [[[...list]]];
  while (down[down.length - 1].some((g) => g.length > 1)) {
    const next: number[][] = [];
    for (const g of down[down.length - 1]) {
      if (g.length > 1) {
        const m = Math.ceil(g.length / 2);
        next.push(g.slice(0, m), g.slice(m));
      } else next.push(g);
    }
    down.push(next);
  }
  const out = down.map((groups, d) => ({ label: d === 0 ? "start" : `split ${d}`, groups, c: 0 }));
  // Merge back up: at each level, pairs of groups that came from one parent are merged.
  let cur = down[down.length - 1];
  for (let d = down.length - 2; d >= 0; d--) {
    const parents = down[d];
    const merged: number[][] = [];
    let k = 0;
    let c = 0;
    for (const g of parents) {
      if (g.length > 1) {
        const r = merge(cur[k], cur[k + 1]);
        merged.push(r.out);
        c += r.c;
        k += 2;
      } else {
        merged.push(cur[k]);
        k += 1;
      }
    }
    cur = merged;
    out.push({ label: `merge ${down.length - 1 - d}`, groups: merged, c });
  }
  return out;
}

export function MergeSortTrace() {
  const [l, setL] = useState<L>("rosen");
  const [k, setK] = useState(0);
  const all = rows(LISTS[l]);
  const shown = all.slice(0, k + 1);
  const total = shown.reduce((s, r) => s + r.c, 0);
  return (
    <Viz label="merge sort, level by level">
      <Controls>
        <Choice
          label="list"
          value={l}
          onChange={(v) => {
            setL(v);
            setK(0);
          }}
          options={[
            { value: "rosen", label: "8, 2, 4, 6, 9, 7, 10, 1, 5, 3" },
            { value: "ex44", label: "4, 3, 2, 5, 1, 8, 7, 6" },
            { value: "rev", label: "9, 8, …, 1" },
          ]}
        />
        <button type="button" className="viz-button" disabled={k >= all.length - 1} onClick={() => setK(k + 1)}>
          Next level
        </button>
        <button type="button" className="viz-button" onClick={() => setK(0)}>
          Restart
        </button>
      </Controls>
      {shown.map((r, i) => (
        <p key={i} className="mono-line">
          <span style={{ opacity: 0.6 }}>{r.label.padEnd(8, " ")}</span> {r.groups.map((g) => g.join(" ")).join("  |  ")}
          {r.c ? <span className="hot">{`   (${r.c} comparisons)`}</span> : null}
        </p>
      ))}
      <Readout>
        {k < all.length - 1
          ? `Showing ${k + 1} of ${all.length} levels.`
          : `Sorted, with ${total} comparisons in all. For n = ${LISTS[l].length} the worst case is n⌈lg n⌉ − 2^⌈lg n⌉ + 1 = ${LISTS[l].length * Math.ceil(Math.log2(LISTS[l].length)) - 2 ** Math.ceil(Math.log2(LISTS[l].length)) + 1} (L1.5.3.3).`}
      </Readout>
    </Viz>
  );
}
