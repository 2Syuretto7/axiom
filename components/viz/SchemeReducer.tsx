"use client";

import { useState } from "react";
import { Label, Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

type Row = { w: string; d: number; say: string };
const dn = (l: string) => l.toLowerCase();
const op = (l: string) => (l === dn(l) ? l.toUpperCase() : dn(l));
const back = (w: string) => [...w].reverse().map(op).join("");
const sup = (l: string) => (l === dn(l) ? l : `${dn(l)}⁻¹`);
/** The recipe of the lesson: cancel, collect cross-caps, collect handles. */
function reduce(start: string): { rows: Row[]; end: string } {
  const rows: Row[] = [{ w: start, d: 0, say: "start" }];
  let w = start;
  let d = 0;
  let caps = 0;
  let handles = 0;
  const push = (nw: string, nd: number, say: string) => { w = nw; d = nd; rows.push({ w, d, say }); };
  for (let guard = 0; guard < 60 && w.length > 2 && d < w.length; guard++) {
    const rest = w.slice(d);
    const i = [...rest].findIndex((l, j) => rest[j + 1] === op(l));
    if (i >= 0) { push(w.slice(0, d + i) + w.slice(d + i + 2), d, `cancel ${sup(rest[i])} ${sup(rest[i + 1])}`); continue; }
    if (d === 0 && w[0] === op(w[w.length - 1])) { push(w.slice(1, -1), 0, `cancel ${sup(w[w.length - 1])} ${sup(w[0])}`); continue; }
    const p = [...rest].findIndex((l, j) => rest.indexOf(l, j + 1) > 0);
    if (p >= 0) {
      const x = rest[p];
      const q = rest.indexOf(x, p + 1);
      caps++;
      push(x + x + w.slice(0, d + p) + back(rest.slice(p + 1, q)) + rest.slice(q + 1), d + 2, `collect the cross-cap ${sup(x)}${sup(x)}`);
      continue;
    }
    let best = [0, rest.length];
    [...rest].forEach((l, j) => { const m = rest.indexOf(op(l), j + 1); if (m > 0 && m - j < best[1] - best[0]) best = [j, m]; });
    const inner = best[0] + 1;
    const m = rest.indexOf(op(rest[inner])) === inner ? -1 : rest.indexOf(op(rest[inner]));
    const cut = m > best[1] ? [best[0], inner, best[1], m] : [m, best[0], inner, best[1]];
    const y = [rest.slice(0, cut[0]), rest.slice(cut[0] + 1, cut[1]), rest.slice(cut[1] + 1, cut[2]), rest.slice(cut[2] + 1, cut[3]), rest.slice(cut[3] + 1)];
    const [a, b] = [rest[cut[0]], rest[cut[1]]];
    push(w.slice(0, d) + a + b + op(a) + op(b) + y[0] + y[3] + y[2] + y[1] + y[4], d + 4, `collect the handle ${sup(a)}${sup(b)}${sup(op(a))}${sup(op(b))}`);
    if (caps) { const c = w[d - 5]; push(w.slice(0, d - 6) + a + a + b + b + c + c + w.slice(d), d, "a cross-cap eats the handle"); caps += 2; } else handles++;
  }
  if (w.length === 2) return { rows, end: w[0] === w[1] ? "the projective plane P₁" : "the sphere" };
  return { rows, end: caps ? `P with index ${caps}, the sphere with ${caps} cross-caps` : `T with index ${handles}, the sphere with ${handles} ${handles === 1 ? "handle" : "handles"}` };
}
const START = ["abacBC", "abcACb", "abbcAddC", "abcdABCD", "aabcdCBD", "abcdabdc", "acbdCABD"];
const HUE: Record<string, string> = { a: "tone-a", b: "tone-c", c: "tone-b", d: "tone-d", e: "tone-e" };
/** Bring a proper scheme to normal form, one rule at a time. */
export function SchemeReducer() {
  const [w, setW] = useState("abcdABCD");
  const [k, setK] = useState(0);
  const { rows, end } = reduce(w);
  const at = Math.min(k, rows.length - 1);
  const load = (v: string) => { setW(v); setK(0); };
  const invent = () => { const l = [..."aabbccddee"].map((x) => ({ x, r: Math.random() })).sort((p, q) => p.r - q.r).map((o) => o.x); load(l.map((x, i) => (l.indexOf(x) < i && Math.random() < 0.72 ? x.toUpperCase() : x)).join("")); };
  const cur = rows[at].w;
  const n = cur.length;
  const pt = (i: number): Pt => { const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n; return { x: -3.6 + 1.7 * Math.cos(t), y: 1.7 * Math.sin(t) }; };
  const first = Math.max(0, at - 9);
  return (
    <Viz label="the recipe for normal forms">
      <Controls>
        <button type="button" className="viz-button" onClick={() => load(START[(START.indexOf(w) + 1) % START.length])}>Another scheme</button>
        <button type="button" className="viz-button" onClick={invent}>Invent one with ten edges</button>
        <button type="button" className="viz-button" onClick={() => setK(at === rows.length - 1 ? 0 : at + 1)}>{at === rows.length - 1 ? "Start again" : "Next step"}</button>
      </Controls>
      <Stage xmin={-5.7} xmax={5.7} ymin={-2.2} ymax={2.2} width={700} label="The polygon of the current word and the list of the steps">
        {(s) => (
          <>
            {n > 2 ? <Poly pts={[...cur].map((_, i) => pt(i))} s={s} fill="currentColor" opacity={0.06} width={0} /> : <circle cx={s.x(-3.6)} cy={s.y(0)} r={1.7 * s.k} fill="currentColor" opacity={0.06} />}
            {[...cur].map((l, i) => { const [p, q] = [pt(i), pt(i + 1)]; const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; const bow = n === 2 ? { x: -3.6, y: i ? 1.7 : -1.7 } : m; const f = l === dn(l) ? 1 : -1; const dd = Math.hypot(q.x - p.x, q.y - p.y); const v = { x: (f * (q.x - p.x)) / dd, y: (f * (q.y - p.y)) / dd }; return <g key={i} className={HUE[dn(l)]}>{n === 2 ? <path d={`M${s.x(p.x)} ${s.y(p.y)}A${1.7 * s.k} ${1.7 * s.k} 0 0 0 ${s.x(q.x)} ${s.y(q.y)}`} fill="none" stroke="currentColor" strokeWidth={3.4} /> : <Seg a={p} b={q} s={s} width={3.4} />}<Poly pts={[{ x: bow.x + 0.13 * v.x, y: bow.y + 0.13 * v.y }, { x: bow.x - 0.09 * v.x - 0.1 * v.y, y: bow.y - 0.09 * v.y + 0.1 * v.x }, { x: bow.x - 0.09 * v.x + 0.1 * v.y, y: bow.y - 0.09 * v.y - 0.1 * v.x }]} s={s} fill="currentColor" opacity={1} width={0.5} /><Label p={{ x: -3.6 + (bow.x + 3.6) * 1.17, y: bow.y * 1.17 - 0.06 }} s={s}>{sup(l)}</Label></g>; })}
            {rows.slice(first, at + 1).map((r, i) => <text key={i} x={s.x(-1.2)} y={s.y(1.8 - 0.42 * i)} fontSize={14} fill="currentColor" opacity={first + i === at ? 1 : 0.65}>{r.d > 0 && <tspan textDecoration="underline">{[...r.w.slice(0, r.d)].map(sup).join(" ")}</tspan>}<tspan>{` ${[...r.w.slice(r.d)].map(sup).join(" ")}`}</tspan><tspan fontStyle="italic" fontSize={12}>{`   ${r.say}`}</tspan></text>)}
          </>
        )}
      </Stage>
      <Readout>{at === rows.length - 1 ? `Normal form reached: ${end}.`.replace("P with index", "the surface P with index").replace("T with index", "the surface T with index") : `Step ${at} of ${rows.length - 1}. ${[...w].some((l, i) => w.indexOf(l) !== i) ? "Some label occurs twice with the same sign: projective type." : "Each label occurs with both signs: torus type."}`}</Readout>
    </Viz>
  );
}
