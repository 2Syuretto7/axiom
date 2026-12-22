"use client";

import { useState } from "react";
import { type Z2, show, times } from "./quadratic";
import { r1, tint } from "./gparts";
import { Choice, Controls, Readout, Viz } from "./parts";

/** Subgroups of ℤ[i] by a basis, with a function that numbers their cosets. */
const S: Record<string, { label: string; basis: Z2[]; ideal: boolean; coset: (z: Z2) => number }> = {
  two: { label: "(2), an ideal", basis: [[2, 0], [0, 2]], ideal: true, coset: ([a, b]) => (a & 1) + 2 * (b & 1) },
  five: { label: "(2 + i), an ideal", basis: [[2, 1], [-1, 2]], ideal: true, coset: ([a, b]) => (((a - 2 * b) % 5) + 5) % 5 },
  int: { label: "ℤ, only a subring", basis: [[1, 0]], ideal: false, coset: ([, b]) => ((b % 7) + 7) % 7 },
  half: { label: "ℤ + 2iℤ, only a subring", basis: [[1, 0], [0, 2]], ideal: false, coset: ([, b]) => b & 1 },
};
const A: Z2[] = [[1, 1], [0, 1], [1, 2]];

/** Dummit and Foote 7.3, Proposition 6: the product of two cosets is well defined exactly because I absorbs. */
export function CosetProduct() {
  const [key, setKey] = useState("two");
  const [i, setI] = useState("0");
  const [j, setJ] = useState("1");
  const { basis, ideal, coset, label } = S[key];
  const [a, b] = [A[Number(i)], A[Number(j)]];
  const reps = (z: Z2) => (basis.length === 1 ? [-2, -1, 0, 1, 2].map((s): Z2 => [z[0] + s * basis[0][0], z[1] + s * basis[0][1]]) : [-1, 0, 1].flatMap((s) => [-1, 0, 1].map((t): Z2 => [z[0] + s * basis[0][0] + t * basis[1][0], z[1] + s * basis[0][1] + t * basis[1][1]])));
  const products = reps(a).flatMap((x) => reps(b).map((y) => times(x, y, -1)));
  const hit = new Set(products.map((p) => p.join()));
  const kinds = new Set(products.map((p) => (key === "int" ? p[1] : coset(p))));
  const X = (x: number) => r1(170 + 24 * x);
  const Y = (y: number) => r1(170 - 24 * y);
  const colours = key === "two" ? 4 : key === "five" ? 5 : key === "int" ? 7 : 2;
  const home = times(a, b, -1);
  const names = A.map((z, k) => ({ value: String(k), label: show(z, "i") }));
  const off = products.find((p) => (key === "int" ? p[1] !== home[1] : coset(p) !== coset(home)));
  return (
    <Viz label="does the product of cosets make sense?">
      <Controls>
        <Choice label="I" value={key} onChange={setKey} options={Object.entries(S).map(([value, s]) => ({ value, label: s.label }))} />
        <Choice label="a" value={i} onChange={setI} options={names} />
        <Choice label="b" value={j} onChange={setJ} options={names} />
      </Controls>
      <svg viewBox="0 0 340 340" width={340} height={340} role="img" aria-label="The Gaussian integers coloured by coset, with the products marked">
        {Array.from({ length: 169 }, (_, k) => {
          const z: Z2 = [(k % 13) - 6, Math.floor(k / 13) - 6];
          const on = hit.has(z.join());
          return (
            <g key={k}>
              <circle cx={X(z[0])} cy={Y(z[1])} r={10} fill={tint(coset(z), colours, on ? 0.85 : 0.28)} stroke={on ? "currentColor" : "none"} strokeWidth={2} />
              {z[0] === 0 && z[1] === 0 && <circle cx={X(0)} cy={Y(0)} r={2} fill="currentColor" />}
            </g>
          );
        })}
      </svg>
      <Readout>
        Colours are the cosets of I = {label}. The ringed points are the products a′b′ for many representatives a′ of {show(a, "i")} + I and b′ of {show(b, "i")} + I. {!off ? `All of them lie in one coset, that of ${show(home, "i")}${ideal ? ", as they must: a′b′ − ab is made of multiples of elements of I, and an ideal absorbs those." : ". That is luck: try another a and b."}` : `They fall in ${kinds.size === 2 ? "two" : "many"} different cosets: ab = ${show(home, "i")}, but other choices give ${show(off, "i")}. So “the product of the cosets” means nothing here. Being closed under multiplication is not enough.`}
      </Readout>
    </Viz>
  );
}
