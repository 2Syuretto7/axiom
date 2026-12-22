"use client";

import { useState } from "react";
import { Label, Poly, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const LIST: Record<string, { label: string; w: string }> = {
  s: { label: "a a⁻¹ b b⁻¹", w: "aAbB" }, t: { label: "a b a⁻¹ b⁻¹", w: "abAB" }, k: { label: "a b a⁻¹ b", w: "abAb" }, p: { label: "a b a b", w: "abab" },
  h: { label: "a b c a⁻¹ b⁻¹ c⁻¹", w: "abcABC" }, q: { label: "a a b c b⁻¹ c⁻¹", w: "aabcBC" }, d: { label: "a b a⁻¹ b⁻¹ c d c⁻¹ d⁻¹", w: "abABcdCD" }, r: { label: "a c a d b c b⁻¹ d", w: "acadbcBd" },
};
const TONE: Record<string, string> = { a: "tone-a", b: "tone-c", c: "tone-b", d: "tone-d" };
const low = (l: string) => l.toLowerCase();
/** Classes of corners of a polygon after pasting, numbered from 1. */
function classes(w: string) {
  const n = w.length;
  const c = Array.from({ length: n }, (_, i) => i);
  const join = (i: number, j: number) => { const [p, q] = [c[i], c[j]]; c.forEach((v, k) => { if (v === p) c[k] = q; }); };
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (low(w[i]) === low(w[j])) {
    if (w[i] === w[j]) { join(i, j); join((i + 1) % n, (j + 1) % n); } else { join(i, (j + 1) % n); join((i + 1) % n, j); }
  }
  const seen = [...new Set(c)];
  return c.map((v) => seen.indexOf(v) + 1);
}
/** Paste the edges of a polygon and count. */
export function PolygonScheme() {
  const [key, setKey] = useState("h");
  const [u, setU] = useState(6);
  const w = LIST[key].w;
  const n = w.length;
  const R = 1.9;
  const at = (i: number): Pt => { const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n; return { x: R * Math.cos(t), y: R * Math.sin(t) }; };
  const on = (i: number, t: number): Pt => ({ x: (1 - t) * at(i).x + t * at(i + 1).x, y: (1 - t) * at(i).y + t * at(i + 1).y });
  const cls = classes(w);
  const pos = (u % (10 * n)) / 10;
  const e = Math.floor(pos);
  const t = pos - e;
  const j = [...w].findIndex((l, k) => k !== e && low(l) === low(w[e]));
  const mate = on(j, w[j] === w[e] ? t : 1 - t);
  const V = Math.max(...cls);
  const E = new Set([...w].map(low)).size;
  const proj = [...w].some((l, i) => w.indexOf(l) !== i);
  const chi = V - E + 1;
  const sup = (l: string) => (l === low(l) ? l : `${low(l)}⁻¹`);
  const name = proj ? ["", "the projective plane", "the Klein bottle"][2 - chi] ?? `the ${2 - chi}-fold projective plane` : ["the sphere", "the torus", "the double torus"][(2 - chi) / 2];
  const head = (i: number) => { const [p, q] = w[i] === low(w[i]) ? [on(i, 0.44), on(i, 0.58)] : [on(i, 0.56), on(i, 0.42)]; const d = Math.hypot(q.x - p.x, q.y - p.y); const v = { x: (q.x - p.x) / d, y: (q.y - p.y) / d }; return [q, { x: p.x - 0.1 * v.y, y: p.y + 0.1 * v.x }, { x: p.x + 0.1 * v.y, y: p.y - 0.1 * v.x }]; };
  return (
    <Viz label="a polygon and its scheme">
      <Controls>
        <Choice label="scheme" options={Object.keys(LIST).map((v) => ({ value: v, label: LIST[v].label }))} value={key} onChange={setKey} />
        <Stepper label="point on the edge" value={u % (10 * n)} min={0} max={10 * n - 1} onChange={setU} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.6} ymax={2.6} width={500} label="A polygon with labelled and coloured edges">
        {(s) => (
          <>
            <Poly pts={[...w].map((_, i) => at(i))} s={s} fill="currentColor" opacity={0.06} width={0} />
            {[...w].map((l, i) => <g key={i} className={TONE[low(l)]}><Seg a={at(i)} b={at(i + 1)} s={s} width={3.5} /><Poly pts={head(i)} s={s} fill="currentColor" opacity={1} width={0.5} /><Label p={{ x: on(i, 0.5).x * 1.17, y: on(i, 0.5).y * 1.17 - 0.06 }} s={s}>{sup(l)}</Label></g>)}
            {cls.map((c, i) => <g key={i}><circle cx={s.x(at(i).x)} cy={s.y(at(i).y)} r={11} fill="var(--canvas)" stroke="currentColor" strokeWidth={1.5} /><text x={s.x(at(i).x)} y={s.y(at(i).y) + 4} textAnchor="middle" fontSize={12} fill="currentColor">{c}</text></g>)}
            <circle cx={s.x(on(e, t).x)} cy={s.y(on(e, t).y)} r={6} fill="currentColor" />
            <circle cx={s.x(mate.x)} cy={s.y(mate.y)} r={6} fill="var(--canvas)" stroke="currentColor" strokeWidth={2.5} />
          </>
        )}
      </Stage>
      <Readout>{`${V} ${V === 1 ? "point comes" : "points come"} from the corners, ${E} edges, 1 face: V − E + F = ${chi}. ${V === 1 ? `All corners are one point, so the group is ⟨${[...new Set([...w].map(low))].join(", ")} | ${[...w].map(sup).join(" ")}⟩.` : "The corners do not all become one point, so the word is not simply the relation of the group."} The surface is ${name}. The open circle is glued to the black point.`.replace("= -", "= −")}</Readout>
    </Viz>
  );
}
