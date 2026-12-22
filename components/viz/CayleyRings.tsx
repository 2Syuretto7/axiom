"use client";

import { useState } from "react";
import { Dot, Label, Poly, type Pt, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Two rings: the elements aᵏ inside and aᵏb outside. */
const at = (k: number, out: boolean, n: number): Pt => { const t = Math.PI / 2 - (2 * Math.PI * k) / n; const r = out ? 2 : 1.1; return { x: r * Math.cos(t), y: r * Math.sin(t) }; };
const WALKS: Record<string, { label: (n: number) => string; word: (n: number) => string }> = {
  an: { label: () => "aⁿ", word: (n) => "a".repeat(n) },
  bb: { label: () => "b²", word: () => "bb" },
  com: { label: () => "a b a⁻¹ b⁻¹", word: () => "abAB" },
  dih: { label: () => "a b a b", word: () => "abab" },
};
/** Walk a relation in the picture of Z/n × Z/2 or of the dihedral group. */
export function CayleyRings() {
  const [n, setN] = useState(6);
  const [twist, setTwist] = useState("abelian");
  const [rel, setRel] = useState("com");
  const [start, setStart] = useState(0);
  const dih = twist === "dihedral";
  const go = (p: { k: number; out: boolean }, c: string) => {
    if (c === "b" || c === "B") return { k: p.k, out: !p.out };
    const e = (c === "a" ? 1 : -1) * (dih && p.out ? -1 : 1);
    return { k: (p.k + e + n) % n, out: p.out };
  };
  const path = [{ k: start % n, out: start >= n }];
  for (const c of WALKS[rel].word(n)) path.push(go(path[path.length - 1], c));
  const end = path[path.length - 1];
  const closed = end.k === path[0].k && end.out === path[0].out;
  const P = path.map((p) => at(p.k, p.out, n));
  const arrow = (p: Pt, q: Pt) => { const m = { x: 0.42 * p.x + 0.58 * q.x, y: 0.42 * p.y + 0.58 * q.y }; const d = Math.hypot(q.x - p.x, q.y - p.y); const u = { x: (q.x - p.x) / d, y: (q.y - p.y) / d }; return [{ x: m.x + 0.1 * u.x, y: m.y + 0.1 * u.y }, { x: m.x - 0.08 * u.x - 0.08 * u.y, y: m.y - 0.08 * u.y + 0.08 * u.x }, { x: m.x - 0.08 * u.x + 0.08 * u.y, y: m.y - 0.08 * u.y - 0.08 * u.x }]; };
  const ks = Array.from({ length: n }, (_, k) => k);
  return (
    <Viz label="relations as closed walks">
      <Controls>
        <Choice label="group" options={[{ value: "abelian", label: "rings in the same direction" }, { value: "dihedral", label: "rings in opposite directions" }]} value={twist} onChange={setTwist} />
        <Choice label="walk" options={Object.keys(WALKS).map((v) => ({ value: v, label: WALKS[v].label(n) }))} value={rel} onChange={setRel} />
        <Stepper label="n" value={n} min={3} max={9} onChange={setN} />
        <Stepper label="starting point" value={start % (2 * n)} min={0} max={2 * n - 1} onChange={setStart} />
      </Controls>
      <Stage xmin={-2.6} xmax={2.6} ymin={-2.4} ymax={2.4} width={440} label="Two rings of group elements joined by spokes">
        {(s) => (
          <>
            {ks.map((k) => <g key={k}>
              <Seg a={at(k, false, n)} b={at(k, true, n)} s={s} cls="tone-c" width={1.3} />
              {[false, true].map((out) => { const p = { k, out }; const q = go(p, "a"); const [u, v] = [at(k, out, n), at(q.k, out, n)]; return <g key={String(out)}><Seg a={u} b={v} s={s} cls="tone-a" width={1.3} /><Poly pts={arrow(u, v)} s={s} cls="tone-a" fill="currentColor" opacity={1} width={0.5} /></g>; })}
            </g>)}
            <Trace pts={P} s={s} width={5} />
            {ks.flatMap((k) => [false, true].map((out) => <Dot key={`${k}${out}`} p={at(k, out, n)} s={s} />))}
            <circle cx={s.x(P[0].x)} cy={s.y(P[0].y)} r={9} fill="none" stroke="currentColor" strokeWidth={2} />
            {!closed && <circle className="tone-c" cx={s.x(P[P.length - 1].x)} cy={s.y(P[P.length - 1].y)} r={9} fill="none" stroke="currentColor" strokeWidth={3} />}
            <Label p={{ x: at(0, false, n).x, y: at(0, false, n).y - 0.32 }} s={s}>1</Label>
          </>
        )}
      </Stage>
      <Readout>{`Walk ${WALKS[rel].label(n)}: ${closed ? "it closes, and it closes from every starting point. This is a relation of the group." : "it does not close. In this group the word is not 1."} The group has ${2 * n} elements.`}</Readout>
    </Viz>
  );
}
