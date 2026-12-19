"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Digraph, N, RelGrid, type M } from "./RelProps";

const START: M = N.map((x) => N.map((y) => [[1, 1], [2, 1], [3, 2], [4, 3]].some(([a, b]) => a === x && b === y)));

/** S ∘ R: (a, c) whenever a R b and b S c for some b. */
const compose = (r: M, s: M): M => r.map((_, i) => r.map((__, j) => r[i].some((v, k) => v && s[k][j])));
const pairs = (m: M) => {
  const out: string[] = [];
  m.forEach((row, i) => row.forEach((v, j) => v && out.push(`(${i + 1}, ${j + 1})`)));
  return out.length ? out.join(", ") : "none";
};
const subset = (a: M, b: M) => a.every((row, i) => row.every((v, j) => !v || b[i][j]));

/** Rosen 9.1: powers of a relation, R^(n+1) = R^n ∘ R, and the test R^n ⊆ R for transitivity. */
export function RelationPowers() {
  const [m, setM] = useState<M>(START);
  const [n, setN] = useState(2);
  const flip = (i: number, j: number) => setM(m.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))));
  const powers: M[] = [m];
  for (let k = 2; k <= 6; k++) powers.push(compose(powers[k - 2], m));
  const Rn = powers[n - 1];
  const square = powers[1];
  const transitive = subset(square, m);
  return (
    <Viz label="Powers of a relation">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center", alignItems: "center" }}>
        <RelGrid m={m} onToggle={flip} />
        <div style={{ textAlign: "center" }}>
          <Digraph m={Rn} size={220} />
          <div className="mono-line">{`R^${n}`}</div>
        </div>
      </div>
      <Controls>
        <Stepper label="n" value={n} min={1} max={6} onChange={setN} />
      </Controls>
      <Readout>
        {`R = {${pairs(m)}}. R^${n} = {${pairs(Rn)}}: the pairs (a, b) joined by a path of exactly ${n} arrows of R. ${
          transitive
            ? "R² ⊆ R, so R is transitive and every power of R lies inside R."
            : `R² is not inside R (it has pairs that R lacks), so R is not transitive.`
        }`}
      </Readout>
    </Viz>
  );
}
