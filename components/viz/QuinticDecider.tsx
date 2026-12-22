"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";
import { polyString } from "./poly";

const m = (n: number | bigint) => String(n).replace("-", "−");
const evalBig = (c: bigint[], x: bigint) => c.reduceRight((s, a) => s * x + a, BigInt(0));
/** The integer roots y with |y| ≤ bound of a polynomial with coefficients c₀, c₁, … */
const integerRoots = (c: bigint[], bound: number) => {
  const out: number[] = [];
  for (let y = -bound; y <= bound; y++) if (evalBig(c, BigInt(y)) === BigInt(0)) out.push(y);
  return out;
};
const isSquare = (n: number) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
/** All five complex roots of x⁵ + Ax + B at once (Weierstrass iteration). */
const roots = (A: number, B: number): C[] => {
  let z: C[] = Array.from({ length: 5 }, (_, k) => [1.5 * Math.cos(1.3 * k + 0.4), 1.5 * Math.sin(1.3 * k + 0.4)]);
  for (let it = 0; it < 300; it++)
    z = z.map((x, i) => {
      const x2 = mul(x, x);
      const f = mul(mul(x2, x2), x);
      const num: C = [f[0] + A * x[0] + B, f[1] + A * x[1]];
      const den = z.reduce<C>((d, w, j) => (j === i ? d : mul(d, [x[0] - w[0], x[1] - w[1]])), [1, 0]);
      const n = den[0] ** 2 + den[1] ** 2 || 1e-18;
      return [x[0] - (num[0] * den[0] + num[1] * den[1]) / n, x[1] - (num[1] * den[0] - num[0] * den[1]) / n];
    });
  return z;
};
const PRESETS = [
  [-1, -1],
  [-5, 12],
  [11, 44],
  [15, 12],
  [20, 16],
  [0, 2],
] as const;

/** The table for x⁵ + Ax + B: discriminant, sextic resolvent (Dummit and Foote, exercise 14.7.21), Galois group. */
export function QuinticDecider() {
  const [A, setA] = useState(-1);
  const [B, setB] = useState(-1);
  const D = 256 * A ** 5 + 3125 * B ** 4;
  const r = Math.max((2 * Math.abs(A)) ** 0.25, (2 * Math.abs(B)) ** 0.2);
  const a = BigInt(A);
  const b = BigInt(B);
  const n = (k: number) => BigInt(k);
  const linear = integerRoots([b, a, n(0), n(0), n(0), n(1)], Math.ceil(r) + 1);
  const S = [-b * b, n(4) * a * b, n(-4) * a * a, n(0), n(0), n(-11) * b, n(-3) * a, n(0), n(0), n(0), n(1)];
  const reducible = linear.length > 0 || integerRoots(S, Math.ceil(2 * r) + 1).length > 0;
  const b4 = b * b * b * b;
  const a2 = a * a;
  const g = [n(256) * a2 * a2 * a2 - n(9375) * a * b4, n(512) * a2 * a2 * a - n(3125) * b4, n(400) * a2 * a2, n(160) * a2 * a, n(40) * a2, n(8) * a, n(1)];
  const groot = integerRoots(g, Math.ceil(10 * r ** 4) + 1);
  const square = isSquare(D);
  const group = reducible ? null : groot.length ? (square ? "D₅" : "F₂₀") : square ? "A₅" : "S₅";
  const z = roots(A, B);
  const R = Math.max(1.6, Math.ceil(r * 5) / 5 + 0.2);
  return (
    <Viz label="the group of x⁵ + Ax + B">
      <Controls>
        <Stepper label="A" value={A} min={-40} max={40} onChange={setA} format={m} />
        <Stepper label="B" value={B} min={-60} max={60} onChange={setB} format={m} />
        <Choice
          label="examples"
          value={`${A},${B}`}
          options={PRESETS.map(([p, q]) => ({ value: `${p},${q}`, label: polyString([q, p, 0, 0, 0, 1]) }))}
          onChange={(v) => {
            const [p, q] = v.split(",").map(Number);
            setA(p);
            setB(q);
          }}
        />
      </Controls>
      <Plot xmin={-1.3 * R} xmax={1.3 * R} ymin={-R} ymax={R} width={400} height={308} label="the five complex roots">
        {(s) =>
          z.map((c, k) => (
            <circle key={k} cx={s.x(c[0]).toFixed(2)} cy={s.y(c[1]).toFixed(2)} r={6} fill={Math.abs(c[1]) < 1e-3 ? "var(--error)" : "var(--link)"} fillOpacity={0.8} />
          ))
        }
      </Plot>
      <div style={{ display: "grid", justifyItems: "center" }}>
        <table className="viz-table viz-table-tight" style={{ width: "auto" }}>
          <tbody>
            <tr>
              <td>irreducible?</td>
              <td>{reducible ? "no" : "yes"}</td>
            </tr>
            <tr>
              <td>D = 256A⁵ + 3125B⁴</td>
              <td>
                {m(D)}, {square ? `the square of ${Math.round(Math.sqrt(D))}` : "not a square"}
              </td>
            </tr>
            <tr>
              <td>integer roots of g</td>
              <td>{groot.length ? groot.map(m).join(", ") : "none"}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {group ? `The Galois group is ${group}. The equation is ${groot.length ? "" : "not "}solvable by radicals.` : `x⁵ + Ax + B is reducible here, so the table of Theorem 4 does not apply${linear.length ? ` (root ${m(linear[0])})` : " (it has a quadratic factor)"}.`} Red points are real roots.
      </Readout>
    </Viz>
  );
}
