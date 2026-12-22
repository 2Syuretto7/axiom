"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, all, conj, conjSub, group, isNormal, same, subName, subgroups } from "./groups";
import { Elements, PickGroup, Row } from "./gparts";

const KEYS: GroupKey[] = ["s3", "d8", "q8", "a4"];

/** Dummit and Foote 3.1: conjugate a subgroup by every element, and see whether it ever moves. */
export function ConjugateSubgroup() {
  const [key, setKey] = useState<GroupKey>("d8");
  const G = group(key);
  const S = subgroups(G);
  const [h, setH] = useState(() => S.findIndex((H) => subName(G, H) === "⟨s⟩"));
  const [g, setG] = useState(1);
  const H = S[h];
  const K = conjSub(G, g, H);
  const family = S.filter((A) => all(G).some((x) => same(conjSub(G, x, H), A)));
  const movers = all(G).filter((x) => !same(conjSub(G, x, H), H));
  return (
    <Viz label="does H survive conjugation?">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(k) => {
            setKey(k);
            setH(1);
            setG(1);
          }}
        />
        <Choice label="Subgroup H" value={String(h)} onChange={(v) => setH(Number(v))} options={S.map((A, i) => ({ value: String(i), label: A.length === G.n ? G.label : subName(G, A) }))} />
      </Controls>
      <Row label="Choose g; the elements that move H are tinted red">
        <Elements G={G} label="g" pick={setG} on={(x) => x === g} colour={(x) => (movers.includes(x) ? "color-mix(in oklab, var(--error) 24%, transparent)" : undefined)} />
      </Row>
      <div className="gp-scroll">
        <table className="gp-table">
          <tbody>
            <tr>
              <th>h in H</th>
              {H.map((x) => (
                <td key={x}>{G.names[x]}</td>
              ))}
            </tr>
            <tr>
              <th>ghg⁻¹</th>
              {H.map((x) => {
                const y = conj(G, g, x);
                return (
                  <td key={x} className={H.includes(y) ? "gp-hit" : "gp-bad"}>
                    {G.names[y]}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        g = {G.names[g]}: gHg⁻¹ = {K.length === G.n ? G.label : subName(G, K)}, {same(K, H) ? (K.every((x) => conj(G, g, x) === x) ? "with every element left where it was" : "the same subgroup, with its elements shuffled") : "a different subgroup (red entries have left H)"}. {isNormal(G, H) ? `No g moves H, so H is normal in ${G.label}.` : `H is not normal. Its ${family.length} conjugates are ${family.map((A) => subName(G, A)).join(", ")}.`}
      </Readout>
    </Viz>
  );
}
