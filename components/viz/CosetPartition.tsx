"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, cosets, group, same, setName, subName, subgroups } from "./groups";
import { Elements, PickGroup, Row, tint } from "./gparts";

const KEYS: GroupKey[] = ["s3", "z12", "d8", "a4"];
const first = (k: GroupKey) => subgroups(group(k)).findIndex((H) => H.length > 1);

/** Dummit and Foote 3.2, Proposition 4: the cosets of H cut G into pieces of equal size. */
export function CosetPartition() {
  const [key, setKey] = useState<GroupKey>("s3");
  const [h, setH] = useState(() => first("s3"));
  const [g, setG] = useState(3);
  const G = group(key);
  const S = subgroups(G);
  const H = S[h];
  const left = cosets(G, H, "left");
  const right = cosets(G, H, "right");
  const L = left.find((c) => c.includes(g))!;
  const R = right.find((c) => c.includes(g))!;
  const agree = left.every((c) => right.some((d) => same(c, d)));
  const row = (cs: number[][], side: string) => (
    <Row label={`${side} cosets`}>
      <div className="eq-classes" style={{ margin: 0 }}>
        {cs.map((c, i) => (
          <div key={i} className="gp-chips" style={{ padding: 6, background: tint(i, cs.length, 0.22), outline: c.includes(g) ? "2px solid var(--link)" : undefined }}>
            {c.map((x) => (
              <button key={x} type="button" className="gp-chip" aria-pressed={x === g} onClick={() => setG(x)}>
                {G.names[x]}
              </button>
            ))}
          </div>
        ))}
      </div>
    </Row>
  );
  return (
    <Viz label="cutting a group into cosets">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setH(first(k));
            setG(1);
          }}
        />
        <Choice label="Subgroup H" value={String(h)} onChange={(v) => setH(Number(v))} options={S.map((K, i) => ({ value: String(i), label: K.length === G.n ? G.label : subName(G, K) }))} />
      </Controls>
      <Row label="G, coloured by left coset; tap g">
        <Elements G={G} label="G" pick={setG} on={(x) => x === g} colour={(x) => tint(left.findIndex((c) => c.includes(x)), left.length)} />
      </Row>
      {row(left, "left")}
      {row(right, "right")}
      <Readout>
        H = {setName(G, H)}. {left.length} cosets of {H.length} each: {G.n} = {H.length} · {left.length}, which is Lagrange&apos;s theorem. For g = {G.names[g]}, {key === "z12" ? "g + H" : "gH"} = {setName(G, L)} and {key === "z12" ? "H + g" : "Hg"} = {setName(G, R)}{same(L, R) ? ", the same set" : ", a different set"}. {agree ? "Every left coset here is a right coset." : "The two partitions of G do not agree."}
      </Readout>
    </Viz>
  );
}
