"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "cube1" | "cube0" | "fifth";
const CASES: Record<Key, { name: string; f: (x: number) => number; finv: (y: number) => number; fp: (x: number) => number; a: number }> = {
  cube1: { name: "f(x) = x³ at a = 1", f: (x) => x ** 3, finv: Math.cbrt, fp: (x) => 3 * x * x, a: 1 },
  cube0: { name: "f(x) = x³ at a = 0", f: (x) => x ** 3, finv: Math.cbrt, fp: (x) => 3 * x * x, a: 0 },
  fifth: { name: "f(x) = x⁵ + x at a = 1", f: (x) => x ** 5 + x, finv: (y) => bisect((x) => x ** 5 + x, y), fp: (x) => 5 * x ** 4 + 1, a: 1 },
};
function bisect(f: (x: number) => number, y: number): number {
  let lo = -10;
  let hi = 10;
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2;
    if (f(m) < y) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}
const H = [0.5, 0.1, 0.01, 0.001, 0.0001, 0.00001];

/** The proof of the inverse function rule: write b + h = f(a + k), and the quotient k/h is the reciprocal of f's quotient. */
export function InverseQuotient() {
  const [key, setKey] = useState<Key>("cube1");
  const [hi, setHi] = useState(0);
  const C = CASES[key];
  const h = H[hi];
  const b = C.f(C.a);
  const k = C.finv(b + h) - C.a;
  const q = k / h;
  const fq = (C.f(C.a + k) - b) / k;
  const fpa = C.fp(C.a);
  return (
    <Viz label="the derivative of an inverse">
      <Controls>
        <Choice label="Case" value={key} onChange={(v) => { setKey(v); setHi(0); }} options={(Object.keys(CASES) as Key[]).map((v) => ({ value: v, label: CASES[v].name }))} />
      </Controls>
      <Controls>
        <Stepper label="h" value={hi} min={0} max={H.length - 1} onChange={setHi} format={(i) => String(H[i])} />
      </Controls>
      <div className="viz-table">
        <table>
          <tbody>
            <tr>
              <td>k = f⁻¹(b + h) − a</td>
              <td>{fmt(k, 6)}</td>
              <td>→ 0, by continuity of f⁻¹</td>
            </tr>
            <tr>
              <td>f&apos;s quotient (f(a + k) − f(a))/k</td>
              <td>{fmt(fq, 6)}</td>
              <td>→ f′(a) = {fmt(fpa, 6)}</td>
            </tr>
            <tr>
              <td className="hot">inverse quotient (f⁻¹(b + h) − f⁻¹(b))/h = k/h</td>
              <td>{fmt(q, 6)}</td>
              <td>{fpa === 0 ? "→ ∞" : `→ 1/f′(a) = ${fmt(1 / fpa, 6)}`}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {fpa === 0
          ? "Here f′(a) = 0, so f's quotient tends to 0 and its reciprocal k/h grows without bound: the cube root has a vertical tangent at 0 and no derivative, as Theorem 4 predicts."
          : "Since h = f(a + k) − f(a), the inverse quotient k/h is exactly the reciprocal of f's quotient. As h → 0, k → 0 too, so k/h → 1/f′(a). Notice that k is never 0 when h is not, because f⁻¹ is one-one: there is no division by zero to worry about."}
      </Readout>
    </Viz>
  );
}
