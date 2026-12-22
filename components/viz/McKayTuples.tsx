"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, group } from "./groups";
import { Act, PickGroup } from "./gparts";

const KEYS: GroupKey[] = ["s3", "z6", "z4", "d10"];

/** Dummit and Foote exercise 3.2.9, McKay's proof of Cauchy's theorem: turn a tuple with product 1 and it still has product 1. */
export function McKayTuples() {
  const [key, setKey] = useState<GroupKey>("s3");
  const [p, setP] = useState<"2" | "3">("3");
  const [i, setI] = useState(1);
  const [turn, setTurn] = useState(0);
  const G = group(key);
  const P = Number(p);
  const tuples: number[][] = [];
  for (let a = 0; a < G.n; a++) {
    if (P === 2) tuples.push([a, G.inv[a]]);
    else for (let b = 0; b < G.n; b++) tuples.push([a, b, G.inv[G.mul[a][b]]]);
  }
  const rotate = (t: number[], s: number) => t.map((_, j) => t[(j + s) % P]);
  const orbits: number[][] = [];
  const seen = new Set<string>();
  for (const t of tuples) {
    if (seen.has(t.join())) continue;
    for (let s = 0; s < P; s++) seen.add(rotate(t, s).join());
    orbits.push(t);
  }
  orbits.sort((a, b) => Number(new Set(b).size === 1) - Number(new Set(a).size === 1));
  const single = orbits.filter((t) => new Set(t).size === 1);
  const full = orbits.length - single.length;
  const t = rotate(orbits[Math.min(i, orbits.length - 1)], turn);
  const alone = new Set(t).size === 1;
  const divides = G.n % P === 0;
  const reset = () => {
    setI(1);
    setTurn(0);
  };
  return (
    <Viz label="turning tuples whose product is 1">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          reset();
        }} />
        <Choice label="Prime p" value={p} onChange={(v) => {
          setP(v);
          reset();
        }} options={[{ value: "2", label: "p = 2" }, { value: "3", label: "p = 3" }]} />
        <Act onClick={() => setTurn((x) => (x + 1) % P)}>Turn the tuple</Act>
        <Act onClick={() => {
          setI((x) => (x + 1) % orbits.length);
          setTurn(0);
        }}>Next family</Act>
      </Controls>
      <p className="mono-line" style={{ fontSize: 20 }}>
        ({t.map((x) => G.names[x]).join(", ")})
      </p>
      <div className="gp-chips" role="img" aria-label={`${single.length} families of one tuple and ${full} families of ${P}`}>
        {orbits.map((o, j) => (
          <span key={j} style={{ display: "inline-flex", gap: 1, padding: 2, outline: j === Math.min(i, orbits.length - 1) ? "2px solid var(--link)" : undefined }}>
            {Array.from({ length: new Set(o).size === 1 ? 1 : P }, (_, s) => (
              <span key={s} className="viz-cell" style={{ width: 11, height: 11, background: new Set(o).size === 1 ? "var(--link)" : "var(--ink-faint)" }} />
            ))}
          </span>
        ))}
      </div>
      <Readout>
        {alone ? `This tuple is constant: ${G.names[t[0]]}, multiplied by itself ${P} times, is ${G.names[0]}. It is a family on its own.` : `Turning gives ${P} different tuples, and each has product ${G.names[0]}.`} There are {G.n}
        {P === 3 ? `² = ${tuples.length}` : ""} tuples in all, and {tuples.length} = {single.length} + {P} · {full}. {divides ? `${P} divides ${G.n}, so ${P} divides ${single.length}. The constant tuple of the identity is one, so there must be more: ${single.length - 1} ${single.length === 2 ? "element" : "elements"} of order ${P}.` : `${P} does not divide ${G.n}, so the argument says nothing, and indeed there is no element of order ${P}.`}
      </Readout>
    </Viz>
  );
}
