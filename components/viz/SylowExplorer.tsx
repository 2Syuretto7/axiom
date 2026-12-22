"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type Group, type GroupKey, type Sub, asGroup, conjSub, cycleString, group, identify, normaliser, same, setName, span, subgroups } from "./groups";
import { PickGroup, tint } from "./gparts";

const KEYS: GroupKey[] = ["s3", "a4", "s4", "d12", "f21", "a5"];

/** All Sylow p-subgroups: grow one by adding normalising elements, then conjugate it. */
function sylow(G: Group, p: number): Sub[] {
  let pa = 1;
  while (G.n % (pa * p) === 0) pa *= p;
  let P: Sub = [0];
  if (G.n <= 24) P = subgroups(G).find((H) => H.length === pa)!;
  else
    while (P.length < pa) {
      const now = P;
      const N = normaliser(G, now);
      P = N.map((g) => span(G, [...now, g])).find((H) => H.length > now.length && pa % H.length === 0)!;
    }
  const out: Sub[] = [];
  for (let g = 0; g < G.n; g++) {
    const Q = conjSub(G, g, P);
    if (!out.some((x) => same(x, Q))) out.push(Q);
  }
  return out;
}

/** Dummit and Foote 4.5, Theorem 18: the Sylow subgroups of a group are all conjugate, and their number is 1 modulo p. */
export function SylowExplorer() {
  const [key, setKey] = useState<GroupKey>("a4");
  const G = group(key);
  const primes = [2, 3, 5, 7].filter((p) => G.n % p === 0);
  const [prime, setPrime] = useState("3");
  const p = primes.includes(Number(prime)) ? Number(prime) : primes[0];
  const [sel, setSel] = useState(0);
  const [turn, setTurn] = useState(1);
  const S = sylow(G, p);
  const P = S[Math.min(sel, S.length - 1)];
  const N = normaliser(G, P);
  let m = G.n;
  while (m % p === 0) m /= p;
  const allowed = Array.from({ length: m }, (_, i) => i + 1).filter((d) => m % d === 0 && d % p === 1 % p);
  // Conjugate everything by an element of the chosen Sylow subgroup: only that subgroup stays put.
  const x = P[(turn % (P.length - 1)) + 1];
  const perm = S.map((Q) => S.findIndex((R) => same(R, conjSub(G, x, Q))));
  const covered = new Set(S.flat()).size;
  return (
    <Viz label="the Sylow subgroups of a group">
      <Controls>
        <PickGroup keys={KEYS} value={key} onChange={(k) => {
          setKey(k);
          setSel(0);
        }} />
        <Choice label="Prime p" value={String(p)} onChange={(v) => {
          setPrime(v);
          setSel(0);
        }} options={primes.map((q) => ({ value: String(q), label: `p = ${q}` }))} />
        <button type="button" className="viz-button" onClick={() => setTurn((t) => t + 1)}>
          Conjugate by another x in P
        </button>
      </Controls>
      <div className="gp-chips">
        {S.map((Q, i) => (
          <button key={i} type="button" className="gp-chip" aria-pressed={same(Q, P)} style={{ background: tint(i, S.length, 0.3), whiteSpace: "normal", maxWidth: 270 }} onClick={() => setSel(i)}>
            <span>
              P{"₀₁₂₃₄₅₆₇₈₉"[i + 1] ?? `₍${i + 1}₎`}: {Q.length > 5 ? `${Q.slice(1, 5).map((g) => G.names[g]).join(", ")}, …` : Q.slice(1).map((g) => G.names[g]).join(", ")}
            </span>
          </button>
        ))}
      </div>
      <Readout>
        |{G.label}| = {G.n} = {G.n / m} · {m}, so a Sylow {p}-subgroup has order {G.n / m}; here it is a copy of {identify(asGroup(G, P))}. The theorem allows n{"₀₁₂₃₄₅₆₇"[p]} to be {allowed.join(" or ")}, and it is {S.length} = |G : N(P)| = {G.n}/{N.length}. {S.length === 1 ? `Being alone, P = ${P.length < 6 ? setName(G, P) : "P₁"} is normal.` : `Conjugating by x = ${G.names[x]}, from the selected P, ${cycleString(perm) === "1" ? "leaves them all in place" : `permutes them as ${cycleString(perm)}`}: only P itself is sure to stay when x runs through P, and the rest move in packets of ${p}-power size, so n ≡ 1 modulo ${p}.`} Together they cover {covered} of the {G.n} elements.
      </Readout>
    </Viz>
  );
}
