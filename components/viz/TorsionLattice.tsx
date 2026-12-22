"use client";

import { useState } from "react";
import { Handle, Label, type Pt, Seg, Stage } from "./geo";
import { Readout, Viz } from "./parts";

const snap = (p: Pt): Pt => ({ x: Math.max(-4, Math.min(4, Math.round(p.x))), y: Math.max(-3, Math.min(3, Math.round(p.y))) });
/** The lattice of a and b modulo (2, 2): the first homology of the Klein bottle. */
export function TorsionLattice() {
  const [p, setP] = useState<Pt>({ x: 2, y: 1 });
  const pts = Array.from({ length: 63 }, (_, i) => ({ x: (i % 9) - 4, y: Math.floor(i / 9) - 3 }));
  const d = p.x - p.y;
  const odd = Math.abs(p.y % 2) === 1;
  const same = (q: Pt) => q.x - q.y === d && Math.abs((q.y - p.y) % 2) === 0;
  const m = (k: number) => String(k).replace("-", "−");
  const co = (k: number) => (Math.abs(k) === 1 ? (k < 0 ? "−" : "") : m(k));
  return (
    <Viz label="loops up to commutators">
      <Stage xmin={-4.6} xmax={4.6} ymin={-3.6} ymax={3.6} width={560} label="Lattice points; points that differ by a multiple of (2, 2) are equal">
        {(s) => (
          <>
            {[-3, -2, -1, 0, 1, 2].map((k) => <Seg key={k} a={{ x: k, y: k }} b={{ x: k + 1, y: k + 1 }} s={s} cls="tone-c" width={k === 0 ? 4 : 1.4} dash={k === 0 ? undefined : "5 4"} />)}
            <Seg a={{ x: 0, y: 0 }} b={{ x: 1, y: 0 }} s={s} cls="tone-a" width={4} />
            {pts.map((q, i) => (same(q) ? <circle key={i} cx={s.x(q.x)} cy={s.y(q.y)} r={8} className="tone-a" fill="currentColor" opacity={0.8} /> : <circle key={i} cx={s.x(q.x)} cy={s.y(q.y)} r={q.x === q.y && q.y % 2 === 0 ? 6 : 3} fill={q.x === q.y && q.y % 2 === 0 ? "var(--canvas)" : "currentColor"} stroke="currentColor" strokeWidth={q.x === q.y && q.y % 2 === 0 ? 2 : 0} opacity={0.65} />))}
            <Label p={{ x: 0.5, y: -0.4 }} s={s} cls="tone-a">a</Label>
            <Label p={{ x: 0.3, y: 0.62 }} s={s} cls="tone-c">β</Label>
            <Handle p={p} s={s} name={`(${m(p.x)}, ${m(p.y)})`} onMove={(q) => setP(snap(q))} constrain={snap} />
          </>
        )}
      </Stage>
      <Readout>{`${co(p.x)}a ${p.y < 0 ? "−" : "+"} ${co(Math.abs(p.y))}b = ${co(d)}a ${p.y < 0 ? "−" : "+"} ${co(Math.abs(p.y))}β, and since 2β = 0 this is ${d === 0 && !odd ? "0" : `${d ? `${co(d)}a` : ""}${d && odd ? " + " : ""}${odd ? "β" : ""}`}. The large points are the same element of ℤ ⊕ ℤ/2. ${d === 0 && odd ? "This element is not 0, but twice it is 0." : ""}`}</Readout>
    </Viz>
  );
}
