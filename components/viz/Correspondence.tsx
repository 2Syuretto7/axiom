"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, asGroup, cosets, group, identify, isNormal, meet, quotient, same, setProduct, subName, subgroups, within } from "./groups";
import { PickGroup } from "./gparts";
import { Lattice } from "./lattice";

const KEYS: GroupKey[] = ["z12", "d8", "q8", "a4", "d12"];
const small = (k: GroupKey) => subgroups(group(k)).findIndex((H) => H.length > 1 && isNormal(group(k), H));

/** Dummit and Foote 3.3, Theorems 18 and 20: the lattice of G/N is the part of the lattice of G above N, and every subgroup A gives a diamond. */
export function Correspondence() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [n, setN] = useState(() => small("d8"));
  const [a, setA] = useState<number | null>(null);
  const G = group(key);
  const S = subgroups(G);
  const N = S[n];
  const Q = quotient(G, N);
  const T = subgroups(Q);
  const cs = cosets(G, N);
  const above = (i: number) => within(N, S[i]);
  const image = (A: number[]) => cs.flatMap((c, i) => (c.some((x) => A.includes(x)) ? [i] : []));
  const A = a === null ? null : S[a];
  const AN = A && setProduct(G, A, N);
  const down = A && meet(A, N);
  const bar = A ? T.findIndex((H) => same(H, image(A))) : -1;
  const name = (H: number[]) => (H.length === G.n ? G.label : subName(G, H));
  const barName = (H: number[]) => {
    const up = S.find((B) => within(N, B) && same(image(B), H))!;
    return same(up, N) ? "1" : `${name(up)}/N`;
  };
  return (
    <Viz label="the lattice above N">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setN(small(k));
          setA(null);
        }} />
        <Choice label="Normal subgroup N" value={String(n)} onChange={(v) => {
          setN(Number(v));
          setA(null);
        }} options={S.map((H, i) => ({ value: String(i), label: name(H) })).filter((_, i) => isNormal(G, S[i]))} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "flex-end", gap: 20, width: "100%" }}>
        <div style={{ flex: "1 1 300px", maxWidth: 400 }}>
          <Lattice G={G} width={400} row={62} label={`Subgroups of ${G.label}; those above N are coloured`} name={(H) => name(H)} onPick={setA} fill={(i) => (i === a ? "var(--success)" : above(i) ? "var(--link)" : "var(--ink-faint)")} edge={(i, j) => above(i) && above(j)} />
        </div>
        <div style={{ flex: "1 1 200px", maxWidth: 260 }}>
          <Lattice G={Q} width={260} row={62} label="Subgroups of the quotient" name={barName} fill={(i) => (i === bar ? "var(--success)" : "var(--link)")} edge={() => true} />
        </div>
      </div>
      <Readout>
        N = {name(N)}. The {T.length} coloured subgroups lie above N, and the lattice of G/N ≅ {identify(Q)} on the right is a copy of that part.{" "}
        {!A || !AN || !down
          ? "Tap any subgroup A on the left."
          : within(N, A)
            ? `A = ${name(A)} contains N, so it corresponds to A/N, of order ${A.length}/${N.length} = ${A.length / N.length}. The index is unchanged: ${G.n / A.length}.`
            : `A = ${name(A)} does not contain N, so it has no point of its own on the right. Its image is AN/N, with AN = ${name(AN)} and A ∩ N = ${name(down)}. The diamond theorem: AN/N ≅ A/(A ∩ N), both ${identify(quotient(asGroup(G, A), down.map((x) => A.indexOf(x)))) === "1" ? "trivial" : identify(quotient(asGroup(G, A), down.map((x) => A.indexOf(x))))}.`}
      </Readout>
    </Viz>
  );
}
