"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Mode = "perm" | "comb" | "bits";

function fact(m: number): number {
  let r = 1;
  for (let i = 2; i <= m; i++) r *= i;
  return r;
}

function binom(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
}

/** Rosen 6.6, Algorithm 1. Returns the next permutation and the positions j, k used, or null at the end. */
function nextPerm(a: number[]): { next: number[]; j: number; k: number } | null {
  const n = a.length;
  let j = n - 2;
  while (j >= 0 && a[j] > a[j + 1]) j--;
  if (j < 0) return null;
  let k = n - 1;
  while (a[j] > a[k]) k--;
  const b = a.slice();
  [b[j], b[k]] = [b[k], b[j]];
  const tail = b.slice(j + 1).reverse();
  return { next: [...b.slice(0, j + 1), ...tail], j, k };
}

/** Rosen 6.6, Algorithm 3. Returns the next r-combination of {1..n} and the index i that was increased. */
function nextComb(a: number[], n: number): { next: number[]; i: number } | null {
  const r = a.length;
  let i = r - 1;
  while (i >= 0 && a[i] === n - r + i + 1) i--;
  if (i < 0) return null;
  const b = a.slice();
  b[i] += 1;
  for (let j = i + 1; j < r; j++) b[j] = b[i] + j - i;
  return { next: b, i };
}

/** Rosen 6.6, Algorithm 2, on a bit string written with the most significant bit first. */
function nextBits(a: number[]): { next: number[]; i: number } | null {
  let i = a.length - 1;
  while (i >= 0 && a[i] === 1) i--;
  if (i < 0) return null;
  const b = a.slice();
  b[i] = 1;
  for (let j = i + 1; j < b.length; j++) b[j] = 0;
  return { next: b, i };
}

function first(mode: Mode, n: number, r: number): number[] {
  if (mode === "perm") return Array.from({ length: n }, (_, i) => i + 1);
  if (mode === "comb") return Array.from({ length: r }, (_, i) => i + 1);
  return Array.from({ length: n }, () => 0);
}

/** Rosen 6.6: step through permutations, r-combinations or bit strings in lexicographic order. */
export function LexOrder() {
  const [mode, setMode] = useState<Mode>("perm");
  const [n, setN] = useState(4);
  const [r, setR] = useState(3);
  const [cur, setCur] = useState<number[]>(first("perm", 4, 3));
  const [rank, setRank] = useState(1);
  const rr = Math.min(r, n);
  const total = mode === "perm" ? fact(n) : mode === "comb" ? binom(n, rr) : 2 ** n;
  const reset = (m: Mode, nn: number, r2: number) => {
    setMode(m);
    setN(nn);
    setR(r2);
    setCur(first(m, nn, Math.min(r2, nn)));
    setRank(1);
  };
  let hot: number[] = [];
  let explain = "";
  if (mode === "perm") {
    const s = nextPerm(cur);
    if (s) {
      hot = [s.j, s.k];
      explain = `The last ascent is at position ${s.j + 1} (${cur[s.j]} < ${cur[s.j + 1]}); everything after it decreases. The smallest entry to its right that is larger than ${cur[s.j]} is ${cur[s.k]}. Swap them and put the tail in increasing order: next is ${s.next.join("")}.`;
    } else explain = "The entries decrease all the way: this is the last permutation.";
  } else if (mode === "comb") {
    const s = nextComb(cur, n);
    if (s) {
      hot = [s.i];
      explain = `The last entry that is not at its maximum is a${s.i + 1} = ${cur[s.i]} (its maximum is n − r + ${s.i + 1} = ${n - rr + s.i + 1}). Increase it by 1 and let the later entries follow consecutively: next is {${s.next.join(", ")}}.`;
    } else explain = `Every entry is at its maximum: {${cur.join(", ")}} is the last ${rr}-combination.`;
  } else {
    const s = nextBits(cur);
    if (s) {
      hot = [s.i];
      explain = `The first 0 from the right is in position ${s.i + 1}. Change it to 1 and the 1s after it to 0s, which is adding 1 in binary: next is ${s.next.join("")}, the subset {${s.next
        .map((b, j) => (b ? j + 1 : 0))
        .filter((x) => x > 0)
        .join(", ")}}.`;
    } else explain = "All bits are 1: this is the last bit string.";
  }
  const step = () => {
    const s = mode === "perm" ? nextPerm(cur) : mode === "comb" ? nextComb(cur, n) : nextBits(cur);
    if (s) {
      setCur(s.next);
      setRank(rank + 1);
    }
  };
  return (
    <Viz label="lexicographic order">
      <Controls>
        <Choice
          label="list"
          options={[
            { value: "perm", label: "permutations" },
            { value: "comb", label: "r-combinations" },
            { value: "bits", label: "bit strings" },
          ]}
          value={mode}
          onChange={(m) => reset(m, n, r)}
        />
        <Stepper label="n" value={n} min={2} max={7} onChange={(v) => reset(mode, v, r)} />
        {mode === "comb" && <Stepper label="r" value={rr} min={1} max={n} onChange={(v) => reset(mode, n, v)} />}
      </Controls>
      <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
        {cur.map((x, i) => (
          <div
            key={i}
            className={hot.includes(i) ? "viz-cell mark" : "viz-cell on"}
            style={{ width: 34, height: 34, lineHeight: "34px", textAlign: "center", fontSize: 16, color: hot.includes(i) ? "var(--canvas)" : undefined }}
          >
            {x}
          </div>
        ))}
      </div>
      <Controls>
        <button type="button" className="viz-button" onClick={step}>
          next
        </button>
        <button type="button" className="viz-button" onClick={() => reset(mode, n, r)}>
          start again
        </button>
      </Controls>
      <Readout>{`Number ${rank} of ${total}. ${explain}`}</Readout>
    </Viz>
  );
}
