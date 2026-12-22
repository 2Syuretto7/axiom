"use client";

import { useState } from "react";
import { gcd } from "./groups";
import { type Z2, show } from "./quadratic";
import { r1, tap, tint } from "./gparts";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Artin 11.4.5: killing a + bi in ℤ[i] leaves a² + b² classes. */
export function GaussianQuotient() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(-1);
  const [sel, setSel] = useState<Z2>([0, 1]);
  const N = a * a + b * b;
  const g = gcd(a, b);
  // With gcd(a, b) = 1 there is r with a + br ≡ 0 mod N, so i becomes r and x + yi becomes x + yr.
  const r = N && g === 1 ? Array.from({ length: N }, (_, t) => t).find((t) => (((a + b * t) % N) + N) % N === 0 && (t * t + 1) % N === 0) : undefined;
  const mod = (x: number) => ((x % N) + N) % N;
  /** A name for the class of z: a residue when the quotient is ℤ/N, otherwise its reduced corner. */
  const cls = ([x, y]: Z2): number => {
    if (r !== undefined) return mod(x + y * r);
    // Coordinates in the basis (a + bi), i(a + bi), scaled by N, reduced.
    return mod(x * a + y * b) * N + mod(-x * b + y * a);
  };
  const seen: number[] = [];
  const pts: Z2[] = [];
  if (N) {
    for (let y = 0; y <= Math.abs(a) + Math.abs(b); y++)
      for (let x = 0; x <= Math.abs(a) + Math.abs(b); x++) {
        const c = cls([x, y]);
        if (!seen.includes(c)) {
          seen.push(c);
          pts.push([x, y]);
        }
      }
  }
  const at = (z: Z2) => (r !== undefined ? cls(z) : seen.indexOf(cls(z)));
  const X = (x: number) => r1(180 + 30 * x);
  const Y = (y: number) => r1(180 - 30 * y);
  const corners: Z2[] = [[0, 0], [a, b], [a - b, a + b], [-b, a]];
  const twin = N ? at(sel) : 0;
  const prime = N > 1 && Array.from({ length: N }, (_, t) => t).slice(2).every((t) => N % t);
  const inert = b === 0 || a === 0 ? Math.abs(a + b) : 0;
  return (
    <Viz label="killing one Gaussian integer">
      <Controls>
        <Stepper label="a" value={a} min={-4} max={4} onChange={setA} />
        <Stepper label="b" value={b} min={-4} max={4} onChange={setB} />
      </Controls>
      <svg viewBox="0 0 360 360" width={360} height={360} role="group" aria-label={`ℤ[i] modulo ${show([a, b], "i")}`}>
        {N > 0 && <polygon points={corners.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")} fill="var(--link)" fillOpacity={0.18} stroke="var(--link)" strokeWidth={2} />}
        {Array.from({ length: 121 }, (_, k) => {
          const z: Z2 = [(k % 11) - 5, Math.floor(k / 11) - 5];
          const c = N ? at(z) : k;
          const on = N > 0 && c === twin;
          return (
            <g key={k} {...tap(show(z, "i"), () => setSel(z), on)}>
              <circle cx={X(z[0])} cy={Y(z[1])} r={13} fill={N ? tint(c, N, on ? 0.9 : 0.3) : "transparent"} stroke="currentColor" strokeWidth={on ? 2 : 0} />
              <text x={X(z[0])} y={Y(z[1]) + 4} textAnchor="middle" fontSize={11} fill="currentColor">
                {r !== undefined ? c : c === 0 && N ? "0" : "·"}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {N === 0
          ? "Killing 0 changes nothing: the quotient is ℤ[i]."
          : `The multiples of ${show([a, b], "i")} are the corners of a square tiling, and a tile has area ${a}² + ${b < 0 ? `(${show([b, 0], "i")})` : b}² = ${N}. So ℤ[i]/(${show([a, b], "i")}) has ${N} ${N === 1 ? "element" : "elements"}. ${
              N === 1 ? "The generator is a unit, so the quotient is the zero ring." : r !== undefined ? `Here a and b are coprime, and i becomes ${r}, since ${r}² ≡ −1 mod ${N}. The label x + ${r}y mod ${N} is an isomorphism with ℤ/${N}${prime ? ", a field" : ""}.` : inert === 3 ? "The quotient is a field with 9 elements: 3 stays prime in ℤ[i]." : `Here a and b have the common factor ${g}, and the quotient is not ℤ/${N}: adding any element ${N / g} times already gives 0.`
            } The ringed points are the class of ${show(sel, "i")}.`}
      </Readout>
    </Viz>
  );
}
