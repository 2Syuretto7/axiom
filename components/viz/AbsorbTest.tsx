"use client";

import { useState } from "react";
import { type Z2, show, times } from "./quadratic";
import { Act, r1, tap } from "./gparts";
import { Controls, Readout, Viz } from "./parts";

const TRY: [string, Z2, Z2][] = [["2 and 2i", [2, 0], [0, 2]], ["2 and i", [2, 0], [0, 1]], ["2 + i and −1 + 2i", [2, 1], [-1, 2]], ["3 and 1 + i", [3, 0], [1, 1]]];

/** Artin 11.3: an ideal of ℤ[i] is an additive subgroup that a quarter turn carries into itself. */
export function AbsorbTest() {
  const [gen, setGen] = useState<[Z2, Z2]>([[2, 0], [0, 1]]);
  const [turn, setTurn] = useState(false);
  const [u, v] = gen;
  const det = u[0] * v[1] - u[1] * v[0];
  const inside = ([x, y]: Z2) => {
    if (det) return (x * v[1] - y * v[0]) % det === 0 && (u[0] * y - u[1] * x) % det === 0;
    for (let s = -40; s <= 40; s++) for (let t = -40; t <= 40; t++) if (s * u[0] + t * v[0] === x && s * u[1] + t * v[1] === y) return true;
    return false;
  };
  const I: Z2 = [0, 1];
  const out = [u, v].find((w) => !inside(times(I, w, -1)));
  const X = (x: number) => r1(180 + 32 * x);
  const Y = (y: number) => r1(180 - 32 * y);
  const pts = Array.from({ length: 121 }, (_, i): Z2 => [(i % 11) - 5, Math.floor(i / 11) - 5]);
  const same = (p: Z2, q: Z2) => p[0] === q[0] && p[1] === q[1];
  return (
    <Viz label="which subgroups absorb?">
      <Controls>
        {TRY.map(([label, a, b]) => (
          <Act key={label} pressed={same(a, u) && same(b, v)} onClick={() => setGen([a, b])}>
            {label}
          </Act>
        ))}
        <Act pressed={turn} onClick={() => setTurn((t) => !t)}>
          {turn ? "Hide i times S" : "Show i times S"}
        </Act>
      </Controls>
      <svg viewBox="0 0 360 360" width={360} height={360} role="group" aria-label="The Gaussian integers; tap two points to generate a subgroup">
        <line x1={0} x2={360} y1={180} y2={180} stroke="currentColor" strokeOpacity={0.25} />
        <line y1={0} y2={360} x1={180} x2={180} stroke="currentColor" strokeOpacity={0.25} />
        {pts.map((p) => {
          const zero = same(p, [0, 0]);
          const isGen = same(p, u) || same(p, v);
          return (
            <g key={p.join()} {...(zero ? {} : tap(show(p, "i"), () => setGen([v, p]), isGen))}>
              <circle cx={X(p[0])} cy={Y(p[1])} r={14} fill="transparent" />
              <circle cx={X(p[0])} cy={Y(p[1])} r={inside(p) ? 7 : 2.4} fill={inside(p) ? "var(--link)" : "currentColor"} fillOpacity={inside(p) ? 1 : 0.5} stroke={isGen ? "currentColor" : "none"} strokeWidth={2.5} />
              {turn && inside(times([0, -1], p, -1)) && <circle cx={X(p[0])} cy={Y(p[1])} r={11} fill="none" stroke={inside(p) ? "var(--success)" : "var(--error)"} strokeWidth={2.2} />}
            </g>
          );
        })}
      </svg>
      <Readout>
        S is all sums of copies of {show(u, "i")} and {show(v, "i")}: always a subgroup of (ℤ[i], +). Multiplying by i is a quarter turn, so S is an ideal only if that turn keeps S inside itself. {out ? `Here i · (${show(out, "i")}) = ${show(times(I, out, -1), "i")} falls outside S, so S is not an ideal.` : det ? `Here it does, and so S absorbs every a + bi: S is an ideal. The quotient ring has ${Math.abs(det)} ${Math.abs(det) === 1 ? "element" : "elements"}.` : "Here S = 0."} Tap any point to replace the older generator.
      </Readout>
    </Viz>
  );
}
