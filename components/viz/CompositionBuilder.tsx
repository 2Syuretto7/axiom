"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, type Sub, asGroup, group, identify, isNormal, low, quotient, subName, subgroups, within } from "./groups";
import { Act, PickGroup, Row } from "./gparts";

const KEYS: GroupKey[] = ["z12", "d8", "s4", "dic12", "a5"];

/** Dummit and Foote 3.4: climb down from G through maximal normal subgroups. Whichever way you go, the factors are the same. */
export function CompositionBuilder() {
  const [key, setKey] = useState<GroupKey>("z12");
  const [chain, setChain] = useState<Sub[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const G = group(key);
  // Every subgroup of A₅ would take a while to list, and only two of them matter here.
  const S = key === "a5" ? [[0], G.names.map((_, i) => i)] : subgroups(G);
  const top = chain.at(-1) ?? S[S.length - 1];
  const inside = (H: Sub, K: Sub) => within(H, K) && H.length < K.length && isNormal(asGroup(G, K), H.map((x) => K.indexOf(x)));
  const normal = S.filter((H) => inside(H, top));
  const next = normal.filter((H) => !normal.some((K) => K.length > H.length && within(H, K)));
  const factor = (H: Sub, K: Sub) => (key === "a5" ? "A₅" : identify(quotient(asGroup(G, K), H.map((x) => K.indexOf(x)))));
  const series = [S[S.length - 1], ...chain];
  const factors = series.slice(1).map((H, i) => factor(H, series[i]));
  const name = (H: Sub) => (H.length === G.n ? G.label : subName(G, H));
  const step = (H: Sub) => {
    const c = [...chain, H];
    setChain(c);
    if (H.length === 1) {
      const s = [S[S.length - 1], ...c];
      const line = s.slice(1).map((K, i) => factor(K, s[i])).join(", ");
      setFound((f) => (f.includes(line) ? f : [...f, line]));
    }
  };
  return (
    <Viz label="breaking a group into simple pieces">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setChain([]);
          setFound([]);
        }} />
        <Act onClick={() => setChain((c) => c.slice(0, -1))} disabled={!chain.length}>
          Undo
        </Act>
        <Act onClick={() => setChain([])} disabled={!chain.length}>
          Another way down
        </Act>
      </Controls>
      <div style={{ display: "grid", justifyItems: "center", gap: 2 }}>
        {series.map((H, i) => (
          <div key={i} style={{ display: "grid", justifyItems: "center", gap: 2 }}>
            {i > 0 && <span className="mono-line hot">│ {factors[i - 1]}</span>}
            <span className="gp-chip">{name(H)}</span>
          </div>
        ))}
      </div>
      {next.length > 0 ? (
        <Row label={`Next: a maximal normal subgroup of ${name(top)}`}>
          <div className="gp-chips">
            {next.map((H) => (
              <Act key={H.join()} onClick={() => step(H)}>
                {name(H)}
              </Act>
            ))}
          </div>
        </Row>
      ) : null}
      <Readout>
        {next.length ? (factors.length ? `Factors so far: ${factors.join(", ")}. ` : `${G.label} has ${next.length} maximal normal ${next.length === 1 ? "subgroup" : "subgroups"}. Choose one. `) : `You have reached 1. The factors, from the top, are ${factors.join(", ")}. `}
        {found.length > 1 ? `Orders you have met: ${found.map((f) => `(${f})`).join(", ")}. The same simple groups each time: that is the Jordan–Hölder theorem.` : !next.length ? (key === "a5" ? `A₅ is simple, so there was only one step.` : `${key === "z12" ? "Go down another way and see which factors turn up, and in which order." : `Every factor is Z${low(2)} or Z${low(3)}, so the group is solvable. Try another way down.`}`) : ""}
      </Readout>
    </Viz>
  );
}
