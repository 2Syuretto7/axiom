"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, group, normaliser, same, subName, subgroups } from "./groups";
import { PickGroup } from "./gparts";
import { Lattice } from "./lattice";

const KEYS: GroupKey[] = ["d8", "q8", "z4z2", "d16", "s3", "a4", "d12"];

/** Dummit and Foote 6.1, Theorem 1(4): in a p-group normalisers grow, so H, N(H), N(N(H)), … climbs to the top. */
export function NormaliserClimb() {
  const [key, setKey] = useState<GroupKey>("d16");
  const G = group(key);
  const S = subgroups(G);
  const [h, setH] = useState(() => subgroups(group("d16")).findIndex((H) => subName(group("d16"), H) === "⟨s⟩"));
  const path = [h];
  for (;;) {
    const N = normaliser(G, S[path[path.length - 1]]);
    const i = S.findIndex((H) => same(H, N));
    if (i === path[path.length - 1]) break;
    path.push(i);
  }
  const name = (i: number) => (S[i].length === G.n ? G.label : subName(G, S[i]));
  const p = [2, 3, 5, 7].filter((q) => G.n % q === 0);
  const top = S[path[path.length - 1]].length === G.n;
  return (
    <Viz label="do normalisers grow?">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setH(1);
        }} />
      </Controls>
      <Lattice G={G} label={`The subgroups of ${G.label}`} name={(_, i) => name(i)} onPick={setH} fill={(i) => (i === h ? "var(--link)" : path.includes(i) ? "var(--success)" : undefined)} />
      <Readout>
        Start at {name(h)} and take normalisers: {path.map(name).join(" < ")}{path.length === 1 ? ", which is its own normaliser" : ""}. {top ? (h === path[path.length - 1] ? "This is the whole group." : `The climb reaches the top in ${path.length - 1} ${path.length === 2 ? "step" : "steps"}.`) : `The climb is stuck below ${G.label}.`} {p.length === 1 ? `${G.label} is a ${p[0]}-group, so no proper subgroup is ever stuck. Tap any other to test it.` : `${G.label} is not a p-group, and some subgroups do get stuck. Can you find them all?`}
      </Readout>
    </Viz>
  );
}
