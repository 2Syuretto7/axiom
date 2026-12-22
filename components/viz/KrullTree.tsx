"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { mod } from "./gfp";

/** An automorphism of the union of F_p ⊂ F_{p^ℓ} ⊂ F_{p^{ℓ²}} ⊂ … as a path in a tree, and the powers of Frobenius near it. */
export function KrullTree() {
  const [ls, setLs] = useState<"2" | "3">("2");
  const l = Number(ls);
  const depth = l === 2 ? 5 : 4;
  const [digits, setDigits] = useState([1, 0, 1, 1, 0]);
  const [t, setT] = useState(1);
  const d = digits.slice(0, depth).map((v) => v % l);
  const res = d.map((_, k) => d.slice(0, k + 1).reduce((s, v, i) => s + v * l ** i, 0));
  const pathOf = (n: number) => Array.from({ length: depth }, (_, k) => Math.floor(mod(n, l ** depth) / l ** k) % l);
  const q = pathOf(t);
  let agree = 0;
  while (agree < depth && q[agree] === d[agree]) agree++;
  const W = 620;
  const H = 250;
  const x = (path: number[]) => {
    let lo = 0;
    let w = W;
    for (const v of path) {
      w /= l;
      lo += v * w;
    }
    return lo + w / 2;
  };
  const y = (k: number) => 18 + (k * (H - 36)) / depth;
  const edges: { a: number[]; b: number[] }[] = [];
  const walk = (path: number[]) => {
    if (path.length === depth) return;
    for (let v = 0; v < l; v++) {
      const b = [...path, v];
      edges.push({ a: path, b });
      walk(b);
    }
  };
  walk([]);
  const on = (p: number[], b: number[]) => b.every((v, i) => v === p[i]);
  const names = ["", "ℓ", "ℓ²", "ℓ³", "ℓ⁴", "ℓ⁵"];
  return (
    <Viz label="the tree of automorphisms">
      <Controls>
        <Choice label="ℓ" value={ls} options={[{ value: "2", label: "ℓ = 2" }, { value: "3", label: "ℓ = 3" }]} onChange={setLs} />
        <Stepper label="t" value={t} min={-40} max={90} onChange={setT} format={(n) => String(n).replace("-", "−")} />
      </Controls>
      <div className="choice" role="group" aria-label="digits of the automorphism" style={{ flexWrap: "wrap" }}>
        {d.map((v, k) => (
          <button key={k} type="button" className="choice-option" onClick={() => setDigits(digits.map((w, i) => (i === k ? (v + 1) % l : w)))}>
            level {k + 1}: {v}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="tree of residues" style={{ width: "100%", maxWidth: 680 }}>
        {edges.map(({ a, b }) => {
          const tau = on(d, b);
          const phi = on(q, b);
          return (
            <g key={b.join("")}>
              <line x1={x(a).toFixed(1)} y1={y(a.length).toFixed(1)} x2={x(b).toFixed(1)} y2={y(b.length).toFixed(1)} stroke={tau ? "var(--link)" : phi ? "var(--error)" : "currentColor"} strokeOpacity={tau || phi ? 1 : 0.25} strokeWidth={tau ? 3 : phi ? 2 : 1} />
              {tau && phi ? <line x1={x(a).toFixed(1)} y1={y(a.length).toFixed(1)} x2={x(b).toFixed(1)} y2={y(b.length).toFixed(1)} stroke="var(--error)" strokeWidth={2} strokeDasharray="5 5" /> : null}
              {tau || phi ? <circle cx={x(b).toFixed(1)} cy={y(b.length).toFixed(1)} r={4} fill={tau ? "var(--link)" : "var(--error)"} /> : null}
            </g>
          );
        })}
      </svg>
      <Readout>
        Blue: the automorphism τ with the residues {res.map((v, k) => `${v} mod ${l ** (k + 1)}`).join(", ")}, … Red: φ^t for t = {String(t).replace("-", "−")}.{" "}
        {agree === depth ? `They agree on all levels shown, so on the field with p^${l ** depth} elements. Deeper down they may part.` : agree === 0 ? "They differ already on the first level." : `They agree on the levels up to ${agree}, that is, on the field with p^${l ** agree} elements (n = ${names[agree]}), and part after that.`} The power t = {res[depth - 1]} agrees with τ on every level shown.
      </Readout>
    </Viz>
  );
}
