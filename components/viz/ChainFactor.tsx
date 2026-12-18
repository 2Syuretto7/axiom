"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

type Key = "sinsq" | "sqsin" | "wig";
const PAIRS: Record<Key, { name: string; g: (x: number) => number; f: (y: number) => number; gp: (x: number) => number; fp: (y: number) => number; a: number }> = {
  sinsq: { name: "sin(x²) at a = 1", g: (x) => x * x, f: Math.sin, gp: (x) => 2 * x, fp: Math.cos, a: 1 },
  sqsin: { name: "(sin x)² at a = 1", g: Math.sin, f: (y) => y * y, gp: Math.cos, fp: (y) => 2 * y, a: 1 },
  wig: { name: "f(g(x)) with g(x) = x² sin(1/x), f(y) = y², a = 0", g: (x) => (x === 0 ? 0 : x * x * Math.sin(1 / x)), f: (y) => y * y, gp: () => 0, fp: (y) => 2 * y, a: 0 },
};
const H = [0.5, 0.1, 0.05, 0.01, 0.001, 0.0001];

/** The chain rule as a product of two stretch factors, with the naive proof's trap shown. */
export function ChainFactor() {
  const [key, setKey] = useState<Key>("sinsq");
  const [hi, setHi] = useState(0);
  const P = PAIRS[key];
  const h = H[hi];
  const a = P.a;
  const ga = P.g(a);
  const dg = P.g(a + h) - ga;
  const total = (P.f(P.g(a + h)) - P.f(ga)) / h;
  const inner = dg / h;
  const outer = dg === 0 ? NaN : (P.f(P.g(a + h)) - P.f(ga)) / dg;
  // For the wiggly g, count small h near this one where g(a + h) = g(a): h = 1/(nπ).
  const zeroNear = key === "wig" ? Math.round(1 / (Math.PI * h)) : 0;
  return (
    <Viz label="the chain rule">
      <Controls>
        <Choice label="Composite" value={key} onChange={(k) => { setKey(k); setHi(0); }} options={(Object.keys(PAIRS) as Key[]).map((k) => ({ value: k, label: PAIRS[k].name }))} />
      </Controls>
      <Controls>
        <Stepper label="h" value={hi} min={0} max={H.length - 1} onChange={setHi} format={(i) => String(H[i])} />
      </Controls>
      <div className="viz-table">
        <table>
          <tbody>
            <tr>
              <td>inner stretch Δg/h</td>
              <td>{fmt(inner, 6)}</td>
              <td>→ g′(a) = {fmt(P.gp(a), 6)}</td>
            </tr>
            <tr>
              <td>outer stretch Δf/Δg</td>
              <td>{Number.isNaN(outer) ? "undefined (Δg = 0)" : fmt(outer, 6)}</td>
              <td>→ f′(g(a)) = {fmt(P.fp(ga), 6)}</td>
            </tr>
            <tr>
              <td className="hot">whole quotient Δ(f∘g)/h</td>
              <td>{fmt(total, 6)}</td>
              <td>→ f′(g(a))·g′(a) = {fmt(P.fp(ga) * P.gp(a), 6)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Readout>
        {key === "wig"
          ? `Here g(a + h) − g(a) = h² sin(1/h) is exactly 0 at h = 1/(nπ) for every n (near this h, n ≈ ${zeroNear}), so the tempting proof that divides by Δg breaks down at points arbitrarily close to 0. The chain rule still holds; the proof in the lesson avoids dividing by Δg.`
          : "Near a, g stretches lengths by about g′(a), and near g(a), f stretches them by about f′(g(a)). Doing one after the other stretches by the product."}
      </Readout>
    </Viz>
  );
}
