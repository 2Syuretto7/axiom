"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Digraph, N, RelGrid, type M } from "./RelProps";

const empty = (): M => N.map(() => N.map(() => false));
const compose = (Rk: M, R: M): M => N.map((_, x) => N.map((_, y) => N.some((_, z) => R[x][z] && Rk[z][y])));
const union = (a: M, b: M): M => a.map((row, i) => row.map((v, j) => v || b[i][j]));
const pairs = (m: M) => {
  const out: string[] = [];
  m.forEach((row, i) => row.forEach((v, j) => v && out.push(`(${N[i]}, ${N[j]})`)));
  return out.length ? `{${out.join(", ")}}` : "∅";
};
const count = (m: M) => m.flat().filter(Boolean).length;
const sup = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** The powers Rⁿ of a relation, and their union R ∪ R² ∪ ⋯, which grows to the transitive closure. */
export function Powers() {
  const [R, setR] = useState<M>(() => {
    const m = empty();
    m[0][1] = m[1][2] = m[2][3] = true;
    return m;
  });
  const [n, setN] = useState(1);
  const flip = (i: number, j: number) => setR(R.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))));
  const powers: M[] = [R];
  for (let k = 1; k < 6; k++) powers.push(compose(powers[k - 1], R));
  const unions: M[] = [R];
  for (let k = 1; k < 6; k++) unions.push(union(unions[k - 1], powers[k]));
  const U = unions[n - 1];
  const added = U.map((row, i) => row.map((v, j) => v && !R[i][j]));
  const stable = unions.findIndex((u, k) => k > 0 && count(u) === count(unions[k - 1]));
  const settles = stable === -1 ? 6 : stable; // first k (1-based) after which nothing new appears
  return (
    <Viz>
      <Controls>
        <Stepper label="n" value={n} min={1} max={5} onChange={setN} />
      </Controls>
      <div className="cmp-grids">
        <RelGrid m={R} onToggle={flip} />
        <Digraph m={R} added={added} />
      </div>
      <ul className="q-list hs-list">
        {powers.slice(0, n).map((p, k) => (
          <li key={k}>
            <span className="q-formula">R{k === 0 ? "" : sup[k + 1]}</span>
            <span className="q-why">{pairs(p)}</span>
          </li>
        ))}
      </ul>
      <Readout>
        {n === 1
          ? `Solid arrows: R. The union so far is just R, with ${count(U)} pairs. `
          : `Solid arrows: R. Dashed: the pairs that R² to R${sup[n]} add. The union R ∪ ⋯ ∪ R${sup[n]} has ${count(U)} pairs. `}
        {settles <= n
          ? `Nothing new appears after R${settles === 1 ? "" : sup[settles]}, so this union is the transitive closure of R.`
          : `It is still growing; increase n.`}
        {" With 4 elements, R ∪ R² ∪ R³ ∪ R⁴ is always the whole closure (exercise 13)."}
      </Readout>
    </Viz>
  );
}
