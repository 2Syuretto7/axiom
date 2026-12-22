"use client";

import { useState } from "react";
import { by, type C, c, minus, plus, show } from "./complex";
import { Dot, Handle, Poly, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

const BASES = {
  plain: { label: "1 and τ", m: [1, 0, 0, 1] },
  slant: { label: "1 and τ + 1", m: [1, 0, 1, 1] },
  far: { label: "τ + 1 and 2τ + 1", m: [1, 1, 1, 2] },
} as const;
type Basis = keyof typeof BASES;
/** A lattice, a point and all its companions, and the point's place in the chosen cell. */
export function LatticeCell() {
  const [tau, setTau] = useState<C>(c(0.4, 1.1));
  const [z, setZ] = useState<C>(c(2.1, 1.7));
  const [k, setK] = useState<Basis>("plain");
  const at = (m: number, n: number) => c(m + n * tau.x, n * tau.y);
  const [a, b, d, e] = BASES[k].m;
  const w1 = at(a, b);
  const w2 = at(d, e);
  const det = w1.x * w2.y - w1.y * w2.x;
  const s1 = (z.x * w2.y - z.y * w2.x) / det;
  const s2 = (w1.x * z.y - w1.y * z.x) / det;
  const m1 = Math.floor(s1 + 1e-9);
  const m2 = Math.floor(s2 + 1e-9);
  const z0 = minus(z, plus(by(w1, m1), by(w2, m2)));
  const box = { xmin: -3, xmax: 3, ymin: -2.4, ymax: 2.4 };
  const inside = (p: C) => Math.abs(p.x) < 3 && Math.abs(p.y) < 2.4;
  const all = Array.from({ length: 19 }, (_, i) => i - 9).flatMap((n) => Array.from({ length: 25 }, (_, j) => at(j - 12, n)));
  return (
    <Viz label="one lattice, many cells">
      <Controls><Choice label="basis" options={(Object.keys(BASES) as Basis[]).map((v) => ({ value: v, label: BASES[v].label }))} value={k} onChange={setK} /></Controls>
      <Stage {...box} width={560} label="Lattice with a fundamental parallelogram" axes>
        {(s) => (
          <>
            <Poly pts={[c(0), w1, plus(w1, w2), w2]} s={s} cls="tone-a" fill="currentColor" opacity={0.16} />
            {all.filter(inside).map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={2.6} fill="currentColor" />)}
            {all.map((p) => plus(p, z0)).filter(inside).map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={3.2} fill="currentColor" className="tone-c" opacity={0.55} />)}
            <Dot p={z0} s={s} name="z₀" cls="tone-c" offset={{ x: 12, y: 16 }} />
            <Handle p={tau} s={s} name="τ" onMove={setTau} constrain={(p) => c(Math.max(-1.5, Math.min(1.5, p.x)), Math.max(0.4, Math.min(1.9, p.y)))} />
            <Handle p={z} s={s} name="z" onMove={setZ} constrain={(p) => c(Math.max(-2.8, Math.min(2.8, p.x)), Math.max(-2.2, Math.min(2.2, p.y)))} />
          </>
        )}
      </Stage>
      <Readout>z = z₀ {m1 < 0 ? "−" : "+"} {Math.abs(m1)}·ω₁ {m2 < 0 ? "−" : "+"} {Math.abs(m2)}·ω₂ with ω₁ = {show(w1)}, ω₂ = {show(w2)}. Area of the cell: {fmt(Math.abs(det), 3)}, the same for every basis. All red points are congruent to z: a doubly periodic function has the same value at each of them.</Readout>
    </Viz>
  );
}
