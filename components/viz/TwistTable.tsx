"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";
import { centre, gcd, semidirect } from "./groups";
import { tint, Pick } from "./gparts";

const CASES: Record<string, [number, number]> = { "15 and 2": [15, 2], "7 and 3": [7, 3], "13 and 4": [13, 4], "3 and 4": [3, 4], "5 and 3": [5, 3], "8 and 2": [8, 2] };
const NAME: Record<string, Record<number, string>> = {
  "15 and 2": { 1: "Z₃₀", 4: "Z₃ × D₁₀", 11: "Z₅ × S₃", 14: "D₃₀" },
  "7 and 3": { 1: "Z₂₁", 2: "order 21, non-abelian", 4: "the same group again" },
  "13 and 4": { 1: "Z₅₂", 5: "a faithful action", 8: "the same group again", 12: "y² acts trivially" },
  "3 and 4": { 1: "Z₁₂", 2: "Z₃ ⋊ Z₄, dicyclic" },
  "5 and 3": { 1: "Z₁₅, the only one" },
  "8 and 2": { 1: "Z₈ × Z₂", 3: "semidihedral", 5: "modular", 7: "D₁₆" },
};

/** Dummit and Foote 5.5: every semidirect product of Zₙ by Zₘ, one for each a with aᵐ = 1. */
export function TwistTable() {
  const [key, setKey] = useState("15 and 2");
  const [sel, setSel] = useState(4);
  const [n, m] = CASES[key];
  const units = Array.from({ length: n }, (_, a) => a).filter((a) => gcd(a, n) === 1);
  const power = (a: number, k: number) => Array.from({ length: k }).reduce<number>((s) => (s * a) % n, 1);
  const good = units.filter((a) => power(a, m) === 1);
  const image = (a: number) => [...new Set(Array.from({ length: m }, (_, k) => power(a, k)))].sort((x, y) => x - y);
  const a = good.includes(sel) ? sel : 1;
  const images = [...new Set(good.map((x) => image(x).join()))];
  const G = semidirect(n, m, a);
  const Z = centre(G).length;
  const twins = good.filter((x) => x !== a && image(x).join() === image(a).join());
  return (
    <Viz label="all the ways to twist">
      <Controls>
        <Pick label="n and m" value={key} onChange={setKey} options={Object.keys(CASES).map((value) => ({ value, label: value }))} />
      </Controls>
      <div className="gp-chips" role="group" aria-label={`The units modulo ${n}`}>
        {units.map((x) => (
          <button key={x} type="button" className="gp-chip" disabled={!good.includes(x)} aria-pressed={x === a} style={{ opacity: good.includes(x) ? 1 : 0.35, background: good.includes(x) ? tint(images.indexOf(image(x).join()), images.length) : undefined }} onClick={() => setSel(x)}>
            {x}
          </button>
        ))}
      </div>
      <div className="gp-scroll">
        <table className="gp-table">
          <thead>
            <tr>
              <th>a</th>
              <th>image of φ</th>
              <th>centre</th>
              <th>group</th>
            </tr>
          </thead>
          <tbody>
            {good.map((x) => (
              <tr key={x} style={{ background: tint(images.indexOf(image(x).join()), images.length, x === a ? 0.4 : 0.15) }}>
                <td>{x}</td>
                <td>{`{${image(x).join(", ")}}`}</td>
                <td>{centre(semidirect(n, m, x)).length}</td>
                <td className="gp-wide">{NAME[key][x]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readout>
        In Z/{n} ⋊ Z/{m} the generator y must act as multiplication by a unit a, and yᵐ = 1 makes aᵐ = 1, so {good.length} of the {units.length} units modulo {n} will do. {a === 1 ? "a = 1 is the trivial action, the direct product." : `For a = ${a} the centre has order ${Z}.`} {twins.length ? `a = ${twins.join(" and ")} has the same image {${image(a).join(", ")}}, so it gives an isomorphic group: only the choice of generator y changes.` : ""} {images.length === good.length ? `The ${good.length === 1 ? "one choice gives one group" : `${good.length} images are all different`}${good.length === 1 ? "" : ", and the groups are too"}.` : `Same colour, same group: ${images.length} groups in all.`}
      </Readout>
    </Viz>
  );
}
