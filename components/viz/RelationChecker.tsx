"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type Group, type GroupKey, group, span } from "./groups";
import { Elements, PickGroup, Row } from "./gparts";

/** Relators as strings: capital letters are inverses. */
const PRES: Record<string, { show: string; rel: string[]; text: string[]; name: string; order: number }> = {
  d8: { show: "⟨a, b | a⁴, b², baba⟩", rel: ["aaaa", "bb", "baba"], text: ["a⁴", "b²", "baba"], name: "D₈", order: 8 },
  q8: { show: "⟨a, b | a² = b², a⁻¹ba = b⁻¹⟩", rel: ["aaBB", "Abab"], text: ["a²b⁻²", "a⁻¹bab"], name: "Q₈", order: 8 },
  a4: { show: "⟨a, b | a³, b³, (ab)²⟩", rel: ["aaa", "bbb", "abab"], text: ["a³", "b³", "(ab)²"], name: "A₄", order: 12 },
  s3: { show: "⟨a, b | a², b², (ab)³⟩", rel: ["aa", "bb", "ababab"], text: ["a²", "b²", "(ab)³"], name: "S₃", order: 6 },
  z2: { show: "⟨a, b | aba⁻¹b⁻¹⟩", rel: ["abAB"], text: ["aba⁻¹b⁻¹"], name: "ℤ²", order: Infinity },
};
const KEYS: GroupKey[] = ["d8", "q8", "s3", "a4", "s4", "v4", "z4"];
const value = (G: Group, w: string, a: number, b: number) => [...w].reduce((g, l) => G.mul[g][l === "a" ? a : l === "b" ? b : l === "A" ? G.inv[a] : G.inv[b]], 0);

/** Dummit and Foote 6.3 (von Dyck): a homomorphism out of ⟨S | R⟩ is a choice of elements that satisfy the relations. */
export function RelationChecker() {
  const [pres, setPres] = useState("d8");
  const [key, setKey] = useState<GroupKey>("d8");
  const [a, setA] = useState(1);
  const [b, setB] = useState(4);
  const G = group(key);
  const P = PRES[pres];
  const values = P.rel.map((w) => value(G, w, a, b));
  const ok = values.every((v) => v === 0);
  const image = span(G, [a, b]);
  let homs = 0;
  let onto = 0;
  for (let x = 0; x < G.n; x++)
    for (let y = 0; y < G.n; y++)
      if (P.rel.every((w) => value(G, w, x, y) === 0)) {
        homs++;
        if (span(G, [x, y]).length === G.n) onto++;
      }
  return (
    <Viz label="which choices satisfy the relations?">
      <Controls>
        <Choice label="Presentation" value={pres} onChange={setPres} options={Object.entries(PRES).map(([v, p]) => ({ value: v, label: p.show }))} />
        <PickGroup label="Target H" keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setA(1);
          setB(group(k).n > 4 ? 4 : 2);
        }} />
      </Controls>
      <Row label="send a to">
        <Elements G={G} label="image of a" pick={setA} on={(g) => g === a} />
      </Row>
      <Row label="send b to">
        <Elements G={G} label="image of b" pick={setB} on={(g) => g === b} />
      </Row>
      <p className="mono-line">
        {P.text.map((t, i) => (
          <span key={t} style={{ marginRight: 18, color: values[i] === 0 ? "var(--success)" : "var(--error)" }}>
            {t} = {G.names[values[i]]} {values[i] === 0 ? "✓" : "✗"}
          </span>
        ))}
      </p>
      <Readout>
        {ok ? `Every relator becomes ${G.names[0]}, so there is exactly one homomorphism to ${G.label} with these values. ` : `A relator is not ${G.names[0]}, so no homomorphism does this. `}
        {ok ? (image.length === G.n ? `The two elements generate ${G.label}, so it is onto${P.order === G.n ? `; both groups have order ${G.n}, so it is an isomorphism with ${P.name}` : `, and ${G.label} is a quotient of ${P.name}`}. ` : `The image has ${image.length} of the ${G.n} elements. `) : ""}
        Of the {G.n * G.n} choices, {homs} satisfy the relations and {onto} of those are onto.
      </Readout>
    </Viz>
  );
}
