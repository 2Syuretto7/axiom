"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, asGroup, group, identify, isNormal, meet, setProduct, subName, subgroups } from "./groups";
import { PickGroup } from "./gparts";

const KEYS: GroupKey[] = ["d12", "z12", "s3", "d8", "a4", "z6z2"];

/** Dummit and Foote 5.4, Theorem 9: G is H × K when both are normal, they meet in 1 and HK = G. */
export function ProductRecogniser() {
  const [key, setKey] = useState<GroupKey>("d12");
  const G = group(key);
  const S = subgroups(G).filter((H) => H.length > 1 && H.length < G.n);
  const [h, setH] = useState(1);
  const [k, setK] = useState(0);
  const [i, j] = [h % S.length, k % S.length];
  const [H, K] = [S[i], S[j]];
  const [n1, n2, m, P] = [isNormal(G, H), isNormal(G, K), meet(H, K), setProduct(G, H, K)];
  const ok = [n1, n2, m.length === 1, P.length === G.n];
  const name = (A: number[]) => subName(G, A);
  let pairs = 0;
  S.forEach((A, x) => S.forEach((B, y) => x < y && A.length * B.length === G.n && meet(A, B).length === 1 && isNormal(G, A) && isNormal(G, B) && pairs++));
  // An h and a k that fail to commute, when there are any.
  const clash = H.flatMap((x) => K.map((y) => [x, y])).find(([x, y]) => G.mul[x][y] !== G.mul[y][x]);
  const options = S.map((A, x) => ({ value: String(x), label: name(A) }));
  const tests = [`H = ${name(H)} is normal`, `K = ${name(K)} is normal`, "H ∩ K = 1", `HK = ${G.label}`];
  return (
    <Viz label="does the group split as a product?">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={setKey} />
        <Choice label="H" value={String(i)} onChange={(v) => setH(Number(v))} options={options} />
        <Choice label="K" value={String(j)} onChange={(v) => setK(Number(v))} options={options} />
      </Controls>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: 16, lineHeight: 1.9 }}>
        {tests.map((t, x) => (
          <li key={t} style={{ color: ok[x] ? "var(--success)" : "var(--error)" }}>
            {ok[x] ? "✓" : "✗"} {t}
          </li>
        ))}
      </ul>
      <Readout>
        |H| = {H.length}, |K| = {K.length}, |H ∩ K| = {m.length}, so HK has {H.length} · {K.length}/{m.length} = {P.length} elements.{" "}
        {ok.every(Boolean)
          ? `All four tests pass: ${G.label} ≅ ${identify(asGroup(G, H))} × ${identify(asGroup(G, K))}, and every h commutes with every k.`
          : ok[2] && ok[3]
            ? `Every element is hk in one way only, but a factor is not normal, so this is not a direct product: ${clash ? `${G.names[clash[0]]} and ${G.names[clash[1]]} do not commute.` : ""}`
            : "Not a direct product of these two."}{" "}
        {pairs ? `${G.label} splits in ${pairs} ${pairs === 1 ? "way" : "ways"} as a product of two smaller subgroups. Find ${pairs === 1 ? "it" : "them all"}.` : `${G.label} never splits: no pair passes all four tests.`}
      </Readout>
    </Viz>
  );
}
