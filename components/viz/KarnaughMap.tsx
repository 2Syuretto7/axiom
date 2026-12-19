"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { SumOfProducts } from "./boolParts";

/** An implicant: the bits of `value` matter only where `care` has a 1. */
type Imp = { value: number; care: number };

const GRAY = [0, 1, 3, 2];
const covers = (p: Imp, m: number) => (m & p.care) === (p.value & p.care);
const popcount = (x: number) => x.toString(2).split("").filter((c) => c === "1").length;

/** Quine–McCluskey: combine implicants differing in one cared-for bit until nothing combines; the survivors are the prime implicants. */
export function primeImplicants(n: number, ones: number[], dcs: number[]): Imp[] {
  const full = (1 << n) - 1;
  let layer: Imp[] = [...ones, ...dcs].map((m) => ({ value: m, care: full }));
  const primes: Imp[] = [];
  const key = (p: Imp) => `${p.value & p.care}/${p.care}`;
  while (layer.length) {
    const used = new Set<string>();
    const next = new Map<string, Imp>();
    for (let i = 0; i < layer.length; i++)
      for (let j = i + 1; j < layer.length; j++) {
        const a = layer[i];
        const b = layer[j];
        if (a.care !== b.care) continue;
        const diff = (a.value ^ b.value) & a.care;
        if (popcount(diff) !== 1) continue;
        const c = { value: a.value & ~diff & full, care: a.care & ~diff };
        next.set(key(c), c);
        used.add(key(a));
        used.add(key(b));
      }
    const seen = new Set<string>();
    for (const p of layer) {
      const k = key(p);
      if (!used.has(k) && !seen.has(k)) primes.push(p);
      seen.add(k);
    }
    layer = [...next.values()];
  }
  return primes.filter((p) => ones.some((m) => covers(p, m)));
}

/** A cover of the ones by as few prime implicants as possible, and among those, as few literals as possible. */
export function minimumCover(n: number, allOnes: number[], allPrimes: Imp[]): Imp[] {
  if (allOnes.length === 0) return [];
  // Essential prime implicants are forced; search only among the rest for the ones they leave uncovered.
  const essential = allPrimes.filter((p) => allOnes.some((m) => covers(p, m) && allPrimes.filter((q) => covers(q, m)).length === 1));
  const ones = allOnes.filter((m) => !essential.some((p) => covers(p, m)));
  const primes = allPrimes.filter((p) => !essential.includes(p) && ones.some((m) => covers(p, m)));
  if (ones.length === 0) return essential;
  const lits = (ps: Imp[]) => ps.reduce((s, p) => s + popcount(p.care), 0);
  for (let size = 1; size <= primes.length; size++) {
    let best: Imp[] | null = null;
    const pick: number[] = [];
    const rec = (start: number) => {
      if (pick.length === size) {
        const ps = pick.map((i) => primes[i]);
        if (ones.every((m) => ps.some((p) => covers(p, m))) && (!best || lits(ps) < lits(best))) best = ps;
        return;
      }
      for (let i = start; i < primes.length; i++) {
        pick.push(i);
        rec(i + 1);
        pick.pop();
      }
    };
    rec(0);
    if (best) return [...essential, ...(best as Imp[])];
  }
  return [...essential, ...primes];
}

const NAMES = ["w", "x", "y", "z"];
const PRESETS: Record<string, { label: string; ones: number[]; dcs: number[] }> = {
  a: { label: "an example", ones: [15, 11, 7, 3, 2, 10], dcs: [] },
  b: { label: "with don't cares", ones: [1, 3, 7, 11, 15], dcs: [0, 2, 5] },
  c: { label: "parity (no simplification)", ones: [1, 2, 4, 7, 8, 11, 13, 14], dcs: [] },
  d: { label: "empty", ones: [], dcs: [] },
};

/** Rosen 12.4: a four-variable Karnaugh map. Click cells to cycle 0, 1 and don't care; the map shows a minimal sum of products. */
export function KarnaughMap() {
  const [preset, setPreset] = useState("a");
  const [cells, setCells] = useState<number[]>(() => cellsFrom("a"));
  const [show, setShow] = useState(0);
  function cellsFrom(k: string) {
    const c = new Array(16).fill(0);
    PRESETS[k].ones.forEach((m) => (c[m] = 1));
    PRESETS[k].dcs.forEach((m) => (c[m] = 2));
    return c;
  }
  const ones = cells.map((v, m) => (v === 1 ? m : -1)).filter((m) => m >= 0);
  const dcs = cells.map((v, m) => (v === 2 ? m : -1)).filter((m) => m >= 0);
  const primes = primeImplicants(4, ones, dcs);
  const cover = minimumCover(4, ones, primes);
  const term = (p: Imp) => NAMES.map((_, i) => ((p.care >> (3 - i)) & 1 ? (p.value >> (3 - i)) & 1 : null));
  const k = Math.min(show, cover.length);
  const hot = k > 0 ? cover[k - 1] : null;
  const essential = primes.filter((p) => ones.some((m) => covers(p, m) && primes.filter((q) => covers(q, m)).length === 1));
  return (
    <Viz label="Karnaugh map">
      <Controls>
        <Choice
          label="start from"
          options={Object.entries(PRESETS).map(([value, p]) => ({ value, label: p.label }))}
          value={preset}
          onChange={(v) => {
            setPreset(v);
            setCells(cellsFrom(v));
            setShow(0);
          }}
        />
        <Stepper label="highlight term" value={k} min={0} max={cover.length} onChange={setShow} />
      </Controls>
      <table className="viz-table viz-table-tight" style={{ margin: "0 auto" }}>
        <thead>
          <tr>
            <th>wx \ yz</th>
            {GRAY.map((c) => (
              <th key={c}>{c.toString(2).padStart(2, "0")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {GRAY.map((r) => (
            <tr key={r}>
              <th>{r.toString(2).padStart(2, "0")}</th>
              {GRAY.map((c) => {
                const m = (r << 2) | c;
                const lit = hot ? covers(hot, m) : false;
                return (
                  <td key={c} className={lit ? "hot" : undefined}>
                    <button
                      type="button"
                      className="viz-button"
                      onClick={() => setCells(cells.map((v, j) => (j === m ? (v + 1) % 3 : v)))}
                      aria-label={`cell w x y z = ${m.toString(2).padStart(4, "0")}`}
                    >
                      {cells[m] === 2 ? "d" : cells[m]}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Minimal sum of products: <SumOfProducts names={NAMES} terms={cover.map(term)} />
      </p>
      <p>
        Prime implicants:{" "}
        {primes.length === 0
          ? "none"
          : primes.map((p, i) => (
              <span key={i}>
                {i > 0 ? ", " : ""}
                <SumOfProducts names={NAMES} terms={[term(p)]} />
                {essential.includes(p) ? " (essential)" : ""}
              </span>
            ))}
      </p>
      <Readout>
        Rows and columns follow the order 00, 01, 11, 10, so neighbouring cells, including those at opposite edges, differ in one variable. {ones.length} ones, {dcs.length} don&apos;t cares; {primes.length} prime implicants; a minimal cover uses {cover.length}
        {hot ? `. The highlighted cells form the block of term ${k}.` : "."}
      </Readout>
    </Viz>
  );
}
