"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, group, meet, same, setName, span, subName, subgroups, within } from "./groups";
import { PickGroup } from "./gparts";
import { Lattice } from "./lattice";

const NOTE: Partial<Record<GroupKey, string>> = {
  z12: "A cyclic group has exactly one subgroup for each divisor of its order, so this is the divisor lattice of 12 upside down.",
  v4: "The Klein four-group has three subgroups of order 2, none containing another: it is not cyclic.",
  s3: "S₃ has one subgroup of order 3 and three of order 2, and no subgroup of order 2 lies in the one of order 3.",
  d8: "D₈ has ten subgroups. The three of order 4 are ⟨r⟩, which is cyclic, and two copies of V₄.",
  q8: "Q₈ has a single element of order 2, so a single subgroup of order 2, and it lies inside every non-trivial subgroup.",
  a4: "A₄ has order 12 but no subgroup of order 6: the converse of Lagrange's theorem fails.",
};
const KEYS = Object.keys(NOTE) as GroupKey[];

/** Dummit and Foote 2.5: the lattice of subgroups of a small group. Tap two subgroups to see where the lines down from them meet, and where the lines up do. */
export function SubgroupLattice() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [picked, setPicked] = useState<number[]>([]);
  const G = group(key);
  const S = subgroups(G);
  const [a, b] = picked;
  const both = a !== undefined && b !== undefined;
  const low = both ? S.findIndex((H) => same(H, meet(S[a], S[b]))) : -1;
  const high = both ? S.findIndex((H) => same(H, span(G, [...S[a], ...S[b]]))) : -1;
  const between = (i: number, lo: number, hi: number) => within(S[lo], S[i]) && within(S[i], S[hi]);
  const lit = (i: number, j: number) => both && [a, b].some((c) => (between(i, low, c) && between(j, low, c)) || (between(i, c, high) && between(j, c, high)));
  const name = (i: number) => (S[i].length === G.n ? G.label : subName(G, S[i]));
  return (
    <Viz label="the lattice of subgroups">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setPicked([]);
          }}
        />
      </Controls>
      <Lattice
        G={G}
        label={`The lattice of subgroups of ${G.label}`}
        name={(_, i) => name(i)}
        onPick={(i) => setPicked((p) => (p.length === 1 && p[0] !== i ? [p[0], i] : [i]))}
        fill={(i) => (picked.includes(i) ? "var(--link)" : i === high ? "var(--success)" : i === low ? "var(--error)" : undefined)}
        edge={lit}
      />
      <Readout>
        {G.label} has order {G.n} and {S.length} subgroups; the numbers on the left are their orders. {NOTE[key]}{" "}
        {!picked.length
          ? "Tap a subgroup to list its elements, then a second one to find their intersection and join."
          : !both
            ? `${name(a)} = ${setName(G, S[a])}. Now tap a second subgroup.`
            : `${name(a)} ∩ ${name(b)} = ${name(low)}, where the lines down meet, and the join ⟨${name(a)}, ${name(b)}⟩ = ${name(high)}, where the lines up meet.`}
      </Readout>
    </Viz>
  );
}
