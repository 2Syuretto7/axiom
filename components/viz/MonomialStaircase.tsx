"use client";

import { useState } from "react";
import { up } from "./groups";
import { Act, tap } from "./gparts";
import { Controls, Readout, Viz } from "./parts";

const name = ([a, b]: number[]) => `${a ? `x${a > 1 ? up(a) : ""}` : ""}${b ? `y${b > 1 ? up(b) : ""}` : ""}` || "1";
const TRY: [string, number[][]][] = [["x³, xy, y²", [[3, 0], [1, 1], [0, 2]]], ["x, y²", [[1, 0], [0, 2]]], ["xy, y²", [[1, 1], [0, 2]]], ["x⁴, x²y, xy³, y⁵", [[4, 0], [2, 1], [1, 3], [0, 5]]]];

/** Dummit and Foote 9.6: a monomial ideal as a staircase; the monomials under it are the remainders. */
export function MonomialStaircase() {
  const [gens, setGens] = useState([[3, 0], [1, 1], [0, 2]]);
  const [t, setT] = useState([2, 1]);
  const divides = (g: number[], m: number[]) => g[0] <= m[0] && g[1] <= m[1];
  const minimal = gens.filter((g) => !gens.some((h) => h !== g && divides(h, g)));
  const under = Array.from({ length: 64 }, (_, i) => [i % 8, Math.floor(i / 8)]).filter((m) => !gens.some((g) => divides(g, m)));
  const finite = gens.some((g) => g[1] === 0) && gens.some((g) => g[0] === 0);
  const by = minimal.find((g) => divides(g, t));
  const toggle = (m: number[]) => {
    setT(m);
    setGens((s) => (s.some((g) => g.join() === m.join()) ? s.filter((g) => g.join() !== m.join()) : [...s.filter((g) => !divides(m, g)), m]));
  };
  return (
    <Viz label="the staircase of a monomial ideal">
      <Controls>
        {TRY.map(([label, g]) => (
          <Act key={label} onClick={() => setGens(g)}>
            {label}
          </Act>
        ))}
        <Act onClick={() => setGens([])}>Clear</Act>
      </Controls>
      <svg viewBox="0 0 360 356" width={360} height={356} role="group" aria-label="Monomials x to the a times y to the b; tap to add or remove a generator">
        {Array.from({ length: 64 }, (_, i) => {
          const m = [i % 8, Math.floor(i / 8)];
          const inside = gens.some((g) => divides(g, m));
          const isGen = minimal.some((g) => g.join() === m.join());
          return (
            <g key={i} {...tap(`${name(m)}${isGen ? ", a generator" : inside ? ", in the ideal" : ", under the staircase"}`, () => toggle(m), isGen)}>
              <rect x={6 + m[0] * 44} y={312 - m[1] * 44} width={42} height={42} fill={inside ? "var(--link)" : "currentColor"} fillOpacity={isGen ? 0.85 : inside ? 0.28 : 0.05} stroke={m.join() === t.join() ? "currentColor" : "none"} strokeWidth={2} />
              <text x={27 + m[0] * 44} y={338 - m[1] * 44} textAnchor="middle" fontSize={14} fill={isGen ? "var(--canvas)" : "currentColor"}>
                {name(m)}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {gens.length ? `The ideal is (${minimal.map(name).join(", ")}): one corner for each generator, and everything above and to the right.` : "With no generators the ideal is 0. Tap a monomial to add it."} {gens.length && by ? `${name(t)} is in the ideal, as a multiple of ${name(by)}.` : gens.length ? `${name(t)} is under the staircase, so no generator divides it.` : ""} {gens.length ? (finite ? `${under.length} monomials lie under it. If these generators are the leading terms of a Gröbner basis of I, those ${under.length} are a basis of F[x, y]/I.` : "The staircase never meets one of the axes, so infinitely many monomials lie under it and the quotient has infinite dimension.") : ""} However you go on adding monomials outside the ideal, you must stop: that is the basis theorem in this case.
      </Readout>
    </Viz>
  );
}
