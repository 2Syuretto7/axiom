"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { type GroupKey, centraliser, centre, classes, group, setName } from "./groups";
import { PickGroup, tap, tint } from "./gparts";

const KEYS: GroupKey[] = ["s3", "d8", "q8", "d10", "a4", "d12", "s4", "heis"];
const W = 600;

/** Dummit and Foote 4.3, Theorem 7: a group laid out in its conjugacy classes. */
export function ClassEquation() {
  const [key, setKey] = useState<GroupKey>("d8");
  const [c, setC] = useState(2);
  const G = group(key);
  const cs = classes(G);
  const Z = centre(G);
  const now = Math.min(c, cs.length - 1);
  const C = centraliser(G, [cs[now][0]]);
  const big = cs.filter((x) => x.length > 1).map((x) => x.length);
  const primes = [2, 3, 5, 7].filter((p) => G.n % p === 0);
  const starts = cs.map((_, i) => cs.slice(0, i).reduce((s, x) => s + x.length, 0));
  const u = W / G.n;
  return (
    <Viz label="the class equation, drawn to scale">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setC(classes(group(k)).findIndex((x) => x.length > 1));
        }} />
      </Controls>
      <svg viewBox={`0 0 ${W} 74`} width={W} height={74} role="group" aria-label={`${cs.length} classes of sizes ${cs.map((x) => x.length).join(", ")}`}>
        {cs.map((x, i) => (
          <g key={i} {...tap(`Class of ${G.names[x[0]]}, size ${x.length}`, () => setC(i), i === now)}>
            <rect x={starts[i] * u + 1} y={6} width={x.length * u - 2} height={42} fill={x.length === 1 ? "var(--link)" : tint(i, cs.length, 0.45)} fillOpacity={x.length === 1 ? 0.6 : 1} stroke={i === now ? "var(--link)" : "currentColor"} strokeOpacity={i === now ? 1 : 0.4} strokeWidth={i === now ? 3 : 1} />
            <text x={(starts[i] + x.length / 2) * u} y={33} textAnchor="middle" fontSize={14} fill="currentColor">
              {x.length}
            </text>
          </g>
        ))}
        <text x={(Z.length * u) / 2} y={66} textAnchor="middle" fontSize={12} fill="currentColor">
          Z(G)
        </text>
      </svg>
      <Readout>
        {G.n} = {Z.length}
        {big.length ? ` + ${big.join(" + ")}` : ""}. Selected: the class {setName(G, cs[now])}. {G.names[cs[now][0]]} commutes with {C.length} {C.length === 1 ? "element" : "elements"}, so its class has {G.n}/{C.length} = {cs[now].length}. {primes.length === 1 ? `Every class outside the centre has a multiple of ${primes[0]} elements, and so has G. So ${primes[0]} divides |Z(G)| = ${Z.length}: the centre cannot be trivial.` : `Every size divides ${G.n}. ${Z.length === 1 ? "Here the centre is trivial, which can happen because the order is not a prime power." : ""}`}
      </Readout>
    </Viz>
  );
}
