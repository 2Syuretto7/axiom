"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

type Perm = number[];
type Named = { name: string; p: Perm };

const compose = (a: Perm, b: Perm): Perm => b.map((x) => a[x]); // a ∘ b: first b, then a
const key = (p: Perm) => p.join(",");
const sup = (k: number) => (k === 1 ? "" : String(k).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join(""));
const power = (p: Perm, k: number): Perm => {
  let q = p.map((_, i) => i);
  for (let i = 0; i < k; i++) q = compose(p, q);
  return q;
};
const cycles = (p: Perm): string => {
  const seen = new Set<number>();
  const out: string[] = [];
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i)) continue;
    const c: number[] = [];
    let j = i;
    while (!seen.has(j)) {
      seen.add(j);
      c.push(j + 1);
      j = p[j];
    }
    if (c.length > 1) out.push(`(${c.join(" ")})`);
  }
  return out.length ? out.join("") : "1";
};

function cyclic(n: number): Named[] {
  const x = Array.from({ length: n }, (_, i) => (i + 1) % n);
  return Array.from({ length: n }, (_, k) => ({ name: k === 0 ? "1" : `x${sup(k)}`, p: power(x, k) }));
}
function dihedral(n: number): Named[] {
  const r = Array.from({ length: n }, (_, i) => (i + 1) % n);
  const s = Array.from({ length: n }, (_, i) => (n - i) % n);
  const out: Named[] = [];
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < n; i++) {
      const rn = i === 0 ? "" : `r${sup(i)}`;
      out.push({ name: (j ? "s" : "") + rn || "1", p: compose(power(s, j), power(r, i)) });
    }
  return out;
}
function permGroup(gens: Perm[]): Named[] {
  const id = gens[0].map((_, i) => i);
  const seen = new Map<string, Perm>([[key(id), id]]);
  const queue = [id];
  while (queue.length) {
    const g = queue.shift()!;
    for (const h of gens) {
      const gh = compose(h, g);
      if (!seen.has(key(gh))) {
        seen.set(key(gh), gh);
        queue.push(gh);
      }
    }
  }
  return [...seen.values()].map((p) => ({ name: cycles(p), p }));
}
function quaternion(): Named[] {
  // Elements 0..7 are 1, -1, i, -i, j, -j, k, -k; unit u in {1,i,j,k} with sign.
  const names = ["1", "−1", "i", "−i", "j", "−j", "k", "−k"];
  const unitMul: [number, number][][] = [
    // rows: 1, i, j, k; entries: [unit, sign] of row·column
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[1, 1], [0, -1], [3, 1], [2, -1]],
    [[2, 1], [3, -1], [0, -1], [1, 1]],
    [[3, 1], [2, 1], [1, -1], [0, -1]],
  ];
  const mul = (a: number, b: number) => {
    const [u, s] = unitMul[a >> 1][b >> 1];
    const sign = (a % 2 ? -1 : 1) * (b % 2 ? -1 : 1) * s;
    return 2 * u + (sign < 0 ? 1 : 0);
  };
  return names.map((name, g) => ({ name, p: Array.from({ length: 8 }, (_, x) => mul(g, x)) }));
}

const GROUPS: Record<string, { label: string; els: () => Named[]; note: string }> = {
  z12: { label: "Z₁₂", els: () => cyclic(12), note: "A cyclic group has exactly one subgroup for each divisor of its order, so its lattice is the divisor lattice of 12 turned upside down." },
  v4: {
    label: "V₄",
    els: () => {
      const a = [1, 0, 3, 2];
      const b = [2, 3, 0, 1];
      const e = [0, 1, 2, 3];
      return [
        { name: "1", p: e },
        { name: "a", p: a },
        { name: "b", p: b },
        { name: "ab", p: compose(a, b) },
      ];
    },
    note: "The Klein four-group has three subgroups of order 2, none containing another: it is not cyclic.",
  },
  s3: { label: "S₃", els: () => permGroup([[1, 2, 0], [1, 0, 2]]), note: "S₃ has one subgroup of order 3 and three of order 2, and no subgroup of order 2 lies in the one of order 3." },
  d8: { label: "D₈", els: () => dihedral(4), note: "D₈ has ten subgroups. The three of order 4 are ⟨r⟩ (cyclic) and two copies of V₄." },
  q8: { label: "Q₈", els: quaternion, note: "Q₈ has a single element of order 2, so a single subgroup of order 2, and it lies inside every non-trivial subgroup." },
  a4: { label: "A₄", els: () => permGroup([[1, 2, 0, 3], [1, 0, 3, 2]]), note: "A₄ has order 12 but no subgroup of order 6: the converse of Lagrange's theorem fails." },
};

function subgroups(G: Named[]) {
  const byKey = new Map(G.map((g) => [key(g.p), g]));
  const closure = (gens: Named[]) => {
    const id = G[0].p.map((_, i) => i);
    const seen = new Map<string, Perm>([[key(id), id]]);
    const queue = [id];
    while (queue.length) {
      const g = queue.shift()!;
      for (const h of gens) {
        const gh = compose(h.p, g);
        if (!seen.has(key(gh))) {
          seen.set(key(gh), gh);
          queue.push(gh);
        }
      }
    }
    return [...seen.keys()].sort();
  };
  const found = new Map<string, { els: string[]; gens: string[] }>();
  const add = (gens: Named[]) => {
    const els = closure(gens);
    const k = els.join("|");
    const label = gens.filter((g) => g.name !== "1").map((g) => g.name);
    const old = found.get(k);
    if (!old || label.length < old.gens.length) found.set(k, { els, gens: label });
  };
  add([]);
  for (const a of G) add([a]);
  for (const a of G) for (const b of G) add([a, b]);
  return [...found.values()]
    .map((h) => ({ ...h, names: h.els.map((e) => byKey.get(e)!.name), order: h.els.length }))
    .sort((x, y) => x.order - y.order);
}

/** Dummit and Foote 2.5: the lattice of subgroups of a small group, each subgroup labelled by generators and joined by lines to the subgroups just above it. Tap one to see its elements and the subgroups that contain it. */
export function SubgroupLattice() {
  const [g, setG] = useState("d8");
  const [sel, setSel] = useState<number | null>(null);
  const G = GROUPS[g].els();
  const subs = subgroups(G);
  const orders = [...new Set(subs.map((h) => h.order))];
  const W = 460;
  const ROW = 78;
  const H = orders.length * ROW + 20;
  const pos = subs.map((h, i) => {
    const level = orders.indexOf(h.order);
    const same = subs.filter((k) => k.order === h.order);
    const j = same.indexOf(h);
    return { x: ((j + 1) * W) / (same.length + 1), y: H - 30 - level * ROW, i };
  });
  const contains = (big: (typeof subs)[number], small: (typeof subs)[number]) => small.els.every((e) => big.els.includes(e));
  const edges: [number, number][] = [];
  subs.forEach((a, i) =>
    subs.forEach((b, j) => {
      if (i === j || a.order >= b.order || !contains(b, a)) return;
      const between = subs.some((c, k) => k !== i && k !== j && a.order < c.order && c.order < b.order && contains(c, a) && contains(b, c));
      if (!between) edges.push([i, j]);
    }),
  );
  const label = (h: (typeof subs)[number]) => (h.order === 1 ? "1" : h.order === G.length ? "G" : `⟨${h.gens.join(", ")}⟩`);
  const chosen = sel !== null && sel < subs.length ? subs[sel] : null;
  const above = chosen ? subs.filter((h) => h !== chosen && contains(h, chosen)).map(label) : [];
  return (
    <Viz label="the lattice of subgroups">
      <Controls>
        <Choice
          label="Group"
          value={g}
          onChange={(v) => {
            setG(v);
            setSel(null);
          }}
          options={Object.entries(GROUPS).map(([value, x]) => ({ value, label: x.label }))}
        />
      </Controls>
      <div style={{ display: "flex", justifyContent: "center", overflowX: "auto" }}>
        <svg className="geo" viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`The lattice of subgroups of ${GROUPS[g].label}`}>
          {edges.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke="currentColor" opacity={chosen && (subs[a] === chosen || subs[b] === chosen) ? 0.9 : 0.35} />
          ))}
          {subs.map((h, i) => (
            <g key={i} onClick={() => setSel(i)} style={{ cursor: "pointer" }}>
              <circle cx={pos[i].x} cy={pos[i].y} r={6} fill={chosen === h ? "var(--error)" : chosen && contains(h, chosen) ? "var(--link)" : "currentColor"} />
              <text x={pos[i].x} y={pos[i].y - 11} textAnchor="middle" fontSize={12} fill="currentColor">
                {label(h)}
              </text>
            </g>
          ))}
          {orders.map((o, l) => (
            <text key={o} x={6} y={H - 26 - l * ROW} fontSize={11} fill="currentColor" opacity={0.6}>
              {o}
            </text>
          ))}
        </svg>
      </div>
      <Readout>
        {`${GROUPS[g].label} has order ${G.length} and ${subs.length} subgroups; the numbers on the left are their orders. ${GROUPS[g].note} ${
          chosen
            ? `Selected: ${label(chosen)}, of order ${chosen.order}, with elements ${chosen.names.join(", ")}. ${above.length ? `It lies in ${above.join(", ")}.` : ""}`
            : "Tap a subgroup to list its elements."
        }`}
      </Readout>
    </Viz>
  );
}
