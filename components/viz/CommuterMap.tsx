"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, centraliser, centre, conj, group, normaliser, setName, span, subName } from "./groups";
import { Elements, PickGroup, Row } from "./gparts";

const KEYS: GroupKey[] = ["s3", "d8", "q8", "d12", "a4"];

/** Dummit and Foote 2.2: the centre, a centraliser and a normaliser, picked out of a group. */
export function CommuterMap() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [a, setA] = useState(1);
  const [g, setG] = useState(4);
  const G = group(key);
  const A = span(G, [a]);
  const [Z, C, N] = [centre(G), centraliser(G, A), normaliser(G, A)];
  const bar = (name: string, S: number[]) => (
    <Row label={`${name}, order ${S.length}`}>
      <Elements G={G} label={name} dim={(x) => !S.includes(x)} colour={(x) => (S.includes(x) ? "color-mix(in oklab, var(--link) 22%, transparent)" : undefined)} on={(x) => x === g} pick={setG} />
    </Row>
  );
  const inC = C.includes(g);
  const inN = N.includes(g);
  return (
    <Viz label="who commutes with a?">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setA(1);
            setG(k === "q8" ? 4 : group(k).n - 1);
          }}
        />
      </Controls>
      <Row label="Choose a; A = ⟨a⟩ is the subgroup it generates">
        <Elements G={G} label="a" pick={setA} on={(x) => x === a} />
      </Row>
      {bar("The centre Z(G)", Z)}
      {bar(`The centraliser C(A) = C(a)`, C)}
      {bar(`The normaliser N(A)`, N)}
      <Readout>
        A = {subName(G, A) === "G" ? "G" : setName(G, A)}. Testing g = {G.names[g]} (outlined; tap another): conjugation by g sends {A.length > 1 ? A.slice(1).map((x) => `${G.names[x]} to ${G.names[conj(G, g, x)]}`).join(", ") : "1 to 1"}. {inC ? "Every element of A stays put, so g centralises A, and therefore normalises it." : inN ? "The elements of A move, but only among themselves: g normalises A without centralising it." : "Some element leaves A, so g does not even normalise A."} Always Z(G) ≤ C(A) ≤ N(A).
      </Readout>
    </Viz>
  );
}
