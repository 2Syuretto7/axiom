"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, group, setName, span } from "./groups";
import { Act, Elements, PickGroup, Row } from "./gparts";

const KEYS: GroupKey[] = ["z12", "s3", "d8", "q8", "a4"];

/** Dummit and Foote 2.1, Proposition 1: pick a subset and test xy⁻¹. */
export function SubgroupBuilder() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [H, setH] = useState<number[]>([0, 4]);
  const G = group(key);
  const pairs = H.flatMap((x) => H.map((y) => [x, y]));
  const bad = pairs.find(([x, y]) => !H.includes(G.mul[x][G.inv[y]]));
  const missing = bad ? G.mul[bad[0]][G.inv[bad[1]]] : null;
  const toggle = (g: number) => setH((h) => (h.includes(g) ? h.filter((x) => x !== g) : [...h, g].sort((a, b) => a - b)));
  return (
    <Viz label="the one-step test">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setH([0]);
          }}
        />
        <Act onClick={() => missing !== null && toggle(missing)} disabled={missing === null}>
          Add the missing element
        </Act>
        <Act onClick={() => setH(span(G, H))} disabled={missing === null}>
          Close it up
        </Act>
        <Act onClick={() => setH([])}>Clear</Act>
      </Controls>
      <Row label={`Tap elements of ${G.label} to put them in H or take them out`}>
        <Elements G={G} label="elements" pick={toggle} on={(g) => H.includes(g)} colour={(g) => (g === missing ? "color-mix(in oklab, var(--error) 30%, transparent)" : H.includes(g) ? "color-mix(in oklab, var(--link) 22%, transparent)" : undefined)} />
      </Row>
      <Readout>
        {!H.length
          ? "H is empty, so it fails condition 1 at once."
          : bad
            ? `Not a subgroup. Take x = ${G.names[bad[0]]} and y = ${G.names[bad[1]]}: then ${key === "z12" ? "x − y" : "xy⁻¹"} = ${G.names[missing!]} (red) is not in H.`
            : `H = ${setName(G, H)} passes: ${H.length === 1 ? "the only" : `all ${H.length * H.length} of the`} ${key === "z12" ? "difference" : "product"}${H.length === 1 ? "" : "s"} ${key === "z12" ? "x − y" : "xy⁻¹"} ${H.length === 1 ? "stays" : "stay"} inside. It is a subgroup of order ${H.length}, and ${H.length} divides ${G.n}.`}{" "}
        Challenge: how few elements can you tap before “Close it up” gives the whole group?
      </Readout>
    </Viz>
  );
}
