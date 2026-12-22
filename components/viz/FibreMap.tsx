"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type GroupKey, cosets, group, identify, quotient, setName, subName } from "./groups";
import { tap, tint } from "./gparts";

type Case = { label: string; G: GroupKey; to: string; H: string[]; f: (g: number) => number; rule: string };
const S3 = () => group("s3");
const CASES: Record<string, Case> = {
  sign: { label: "sign on S₃", G: "s3", to: "{±1}", H: ["1", "−1"], f: (g) => (S3().ord[g] === 2 ? 1 : 0), rule: "the sign of a permutation" },
  times: { label: "x ↦ 4x on ℤ/12", G: "z12", to: "ℤ/12", H: Array.from({ length: 12 }, (_, i) => String(i)), f: (g) => (4 * g) % 12, rule: "x ↦ 4x" },
  square: { label: "D₈ on its diagonals", G: "d8", to: "S₂", H: ["1", "(d₁ d₂)"], f: (g) => g % 2, rule: "how a symmetry permutes the two diagonals" },
  signs: { label: "Q₈ → V₄", G: "q8", to: "V₄", H: ["1", "a", "b", "c"], f: (g) => g >> 1, rule: "forgetting the sign, with i ↦ a, j ↦ b, k ↦ c" },
  pairs: { label: "A₄ on the three pairings", G: "a4", to: "S₃", H: ["1", "(1 2 3)", "(1 3 2)", "(1 2)", "(1 3)", "(2 3)"], f: (g) => pairing(g), rule: "how a permutation moves the pairings 12|34, 13|24, 14|23" },
};
function pairing(g: number): number {
  const p = (group("a4") as unknown as { perms: number[][] }).perms[g];
  // Pairing k (0, 1, 2) joins point 0 to point k + 1.
  const image = [0, 1, 2].map((k) => {
    const [x, y] = [p[0], p[k + 1]];
    return x === 0 ? y - 1 : y === 0 ? x - 1 : 5 - x - y;
  });
  return { "0,1,2": 0, "1,2,0": 1, "2,0,1": 2 }[image.join()] ?? 0;
}
const W = 560;

/** Dummit and Foote 3.3, Theorem 16: a homomorphism is a quotient map followed by an injection. */
export function FibreMap() {
  const [key, setKey] = useState("signs");
  const [sel, setSel] = useState(1);
  const c = CASES[key];
  const G = group(c.G);
  const K = G.names.map((_, g) => g).filter((g) => c.f(g) === 0);
  const cs = cosets(G, K);
  const now = Math.min(sel, cs.length - 1);
  const H = Math.max(G.n, c.H.length) * 27 + 30;
  const order = cs.flat();
  const yG = (g: number) => 34 + ((order.indexOf(g) + 0.5) * (H - 34)) / G.n;
  const yC = (i: number) => cs[i].reduce((s, g) => s + yG(g), 0) / cs[i].length;
  const yH = (h: number) => 34 + ((h + 0.5) * (H - 34)) / c.H.length;
  const h = c.f(cs[now][0]);
  return (
    <Viz label="collapse, then embed">
      <Controls>
        <Choice label="Homomorphism" value={key} onChange={(k) => {
          setKey(k);
          setSel(1);
        }} options={Object.entries(CASES).map(([value, x]) => ({ value, label: x.label }))} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="group" aria-label={`${G.label} collapses onto ${cs.length} cosets, which embed in ${c.to}`}>
        {[["G = " + G.label, 80], ["G/ker φ", 285], [c.to, 490]].map(([s, x]) => (
          <text key={s} x={x} y={16} textAnchor="middle" fontSize={14} fill="currentColor">
            {s}
          </text>
        ))}
        {cs.map((coset, i) => {
          const on = i === now;
          return (
            <g key={i} {...tap(`The fibre of ${coset.map((g) => G.names[g]).join(", ")}`, () => setSel(i), on)}>
              {coset.map((g) => (
                <line key={g} x1={125} y1={yG(g)} x2={250} y2={yC(i)} stroke={on ? "var(--link)" : "currentColor"} strokeOpacity={on ? 1 : 0.3} strokeWidth={on ? 2.2 : 1.1} />
              ))}
              <line x1={320} y1={yC(i)} x2={450} y2={yH(c.f(coset[0]))} stroke={on ? "var(--link)" : "currentColor"} strokeOpacity={on ? 1 : 0.4} strokeWidth={on ? 2.2 : 1.1} />
              {coset.map((g) => (
                <g key={g}>
                  <rect x={35} y={yG(g) - 11} width={90} height={22} fill={tint(i, cs.length, on ? 0.6 : 0.3)} />
                  <text x={80} y={yG(g) + 5} textAnchor="middle" fontSize={13} fill="currentColor">
                    {G.names[g]}
                  </text>
                </g>
              ))}
              <rect x={250} y={yC(i) - 13} width={70} height={26} fill={tint(i, cs.length, on ? 0.6 : 0.3)} stroke={on ? "var(--link)" : "none"} strokeWidth={2} />
              <text x={285} y={yC(i) + 5} textAnchor="middle" fontSize={12} fill="currentColor">
                {i === 0 ? "K" : `${G.names[coset[0]]}K`}
              </text>
            </g>
          );
        })}
        {c.H.map((name, x) => {
          const i = cs.findIndex((coset) => c.f(coset[0]) === x);
          return (
            <g key={x} opacity={i < 0 ? 0.35 : 1}>
              <rect x={450} y={yH(x) - 11} width={80} height={22} fill={i < 0 ? "none" : tint(i, cs.length, i === now ? 0.6 : 0.3)} stroke="currentColor" strokeOpacity={0.3} />
              <text x={490} y={yH(x) + 5} textAnchor="middle" fontSize={13} fill="currentColor">
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        φ is {c.rule}. The kernel is K = {setName(G, K)}{K.length < G.n && subName(G, K).length < 12 ? ` = ${subName(G, K)}` : ""}. The selected fibre is everything φ sends to {c.H[h]}: {setName(G, cs[now])}, one coset of K. {G.n} elements in fibres of {K.length} give {cs.length} cosets, and these match the image one for one: G/K ≅ φ(G) ≅ {identify(quotient(G, K))}.
      </Readout>
    </Viz>
  );
}
