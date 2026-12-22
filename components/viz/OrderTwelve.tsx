"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, centre, group } from "./groups";
import { Elements, Row, tint } from "./gparts";

/** Artin 7.8.1: three choices settle a group of order 12. */
export function OrderTwelve() {
  const [n3, setN3] = useState<"1" | "4">("1");
  const [two, setTwo] = useState<"z4" | "v4">("z4");
  const [act, setAct] = useState<"no" | "yes">("yes");
  const key: GroupKey = n3 === "4" ? "a4" : two === "z4" ? (act === "no" ? "z12" : "dic12") : act === "no" ? "z6z2" : "d12";
  const G = group(key);
  const orders = [1, 2, 3, 4, 6, 12].filter((o) => G.ord.includes(o));
  const why: Partial<Record<GroupKey, string>> = {
    a4: "Four Sylow 3-subgroups hold 4 · 2 = 8 elements of order 3, leaving room for one Sylow 2-subgroup only. G permutes the four faithfully, so it is a subgroup of order 12 in S₄.",
    z12: "Everything commutes, and Z₃ × Z₄ is cyclic because 3 and 4 are coprime.",
    dic12: "A generator of Z₄ inverts the elements of order 3. Its square commutes with them, so x² is central and is the only element of order 2. This is the group T of the theorem.",
    z6z2: "Everything commutes, and no element has order 12.",
    d12: "Some elements of V₄ invert the elements of order 3 and one does not; that one is the central half-turn r³.",
  };
  return (
    <Viz label="three questions settle order 12">
      <Controls>
        <Choice label="Sylow 3-subgroups" value={n3} onChange={setN3} options={[{ value: "1", label: "n₃ = 1" }, { value: "4", label: "n₃ = 4" }]} />
        {n3 === "1" && <Choice label="Sylow 2-subgroup" value={two} onChange={setTwo} options={[{ value: "z4", label: "Z₄" }, { value: "v4", label: "V₄" }]} />}
        {n3 === "1" && <Choice label="It moves Z₃ by conjugation" value={act} onChange={setAct} options={[{ value: "no", label: "not at all" }, { value: "yes", label: "by inversion" }]} />}
      </Controls>
      <p className="mono-line" style={{ fontSize: 20 }}>
        {G.label}
      </p>
      {orders.map((o) => (
        <Row key={o} label={`order ${o}: ${G.ord.filter((x) => x === o).length}`}>
          <Elements G={G} label={`order ${o}`} items={G.names.map((_, i) => i).filter((i) => G.ord[i] === o)} colour={() => tint(orders.indexOf(o), orders.length)} />
        </Row>
      ))}
      <Readout>
        {why[key]} Its centre has order {centre(G).length}. Run through all the choices: you get five groups, and the numbers of elements of each order tell them apart.
      </Readout>
    </Viz>
  );
}
