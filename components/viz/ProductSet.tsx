"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, group, meet, same, setName, setProduct, span, subName, subgroups } from "./groups";
import { PickGroup, tint } from "./gparts";

const KEYS: GroupKey[] = ["s3", "d8", "a4", "z12"];
const pairFor = (k: GroupKey): [number, number] => (k === "s3" ? [1, 2] : k === "d8" ? [1, 2] : k === "a4" ? [1, 4] : [2, 3]);

/** Dummit and Foote 3.2, Proposition 13: in the table of products hk every value appears |H ∩ K| times. */
export function ProductSet() {
  const [key, setKey] = useState<GroupKey>("s3");
  const [[h, k], setHK] = useState<[number, number]>(pairFor("s3"));
  const G = group(key);
  const S = subgroups(G);
  const [H, K] = [S[h], S[k]];
  const [HK, KH, both] = [setProduct(G, H, K), setProduct(G, K, H), meet(H, K)];
  const closed = same(HK, KH);
  const options = S.map((A, i) => ({ value: String(i), label: A.length === G.n ? G.label : subName(G, A) }));
  return (
    <Viz label="how big is HK?">
      <Controls>
        <PickGroup
          keys={KEYS}
          value={key}
          onChange={(x) => {
            setKey(x);
            setHK(pairFor(x));
          }}
        />
        <Choice label="H" value={String(h)} onChange={(v) => setHK([Number(v), k])} options={options} />
        <Choice label="K" value={String(k)} onChange={(v) => setHK([h, Number(v)])} options={options} />
      </Controls>
      <div className="gp-scroll">
        <table className="gp-table" aria-label="Products hk, with h down the side and k along the top">
          <tbody>
            <tr>
              <th>h \ k</th>
              {K.map((y) => (
                <th key={y}>{G.names[y]}</th>
              ))}
            </tr>
            {H.map((x) => (
              <tr key={x}>
                <th>{G.names[x]}</th>
                {K.map((y) => {
                  const v = G.mul[x][y];
                  return (
                    <td key={y} style={{ background: tint(HK.indexOf(v), HK.length) }}>
                      {G.names[v]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        H ∩ K = {setName(G, both)}, so each colour appears {both.length === 1 ? "once" : `${both.length} times`} and |HK| = {H.length} · {K.length} / {both.length} = {HK.length}. {closed ? `HK = KH, so HK is a subgroup of order ${HK.length}.` : `HK ≠ KH: ${G.names[KH.find((x) => !HK.includes(x))!]} is in KH and not in HK. So HK is not a subgroup${G.n % HK.length ? ` (${HK.length} does not even divide ${G.n})` : ""}; the subgroup ⟨H, K⟩ has order ${span(G, [...H, ...K]).length}.`}
      </Readout>
    </Viz>
  );
}
