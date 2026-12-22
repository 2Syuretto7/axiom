"use client";

import { useState } from "react";
import { type Pt, Stage, Trace } from "./geo";
import { Controls, Readout, Viz } from "./parts";

type Arc = { u: number; v: number; l: string };
type State = { arcs: Arc[]; next: [number, number] | null };
const SETS = ["aa, b, abA", "aa, aaa", "aa, bb, aba, bab", "ab, ba", "a, bb", "aa, b, abbA, abaBA", "abAB"];
const inv = (c: string) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase());
const reduced = (w: string) => [...w].reduce((t, c) => (t && t[t.length - 1] === inv(c) ? t.slice(0, -1) : t + c), "");
/** The wedge of closed walks that read the given words. */
function wedge(words: string[]): Arc[] {
  const count = { n: 0 };
  return words.flatMap((w) => [...w].map((c, i) => {
    const from = i === 0 ? 0 : count.n;
    const to = i === w.length - 1 ? 0 : ++count.n;
    return c === c.toLowerCase() ? { u: from, v: to, l: c } : { u: to, v: from, l: c.toLowerCase() };
  }));
}
function findFold(arcs: Arc[]): [number, number] | null {
  for (let i = 0; i < arcs.length; i++) for (let j = i + 1; j < arcs.length; j++) if (arcs[i].l === arcs[j].l && (arcs[i].u === arcs[j].u || arcs[i].v === arcs[j].v)) return [i, j];
  return null;
}
function fold(arcs: Arc[], [i, j]: [number, number]): Arc[] {
  const [p, q] = [arcs[i], arcs[j]];
  const [x, y] = p.u === q.u ? [p.v, q.v] : [p.u, q.u];
  const [keep, drop] = [Math.min(x, y), Math.max(x, y)];
  const to = (k: number) => (k === drop ? keep : k);
  return arcs.filter((_, k) => k !== j).map((e) => ({ u: to(e.u), v: to(e.v), l: e.l }));
}
function stages(words: string[]): State[] {
  const out: State[] = [];
  for (let arcs = wedge(words); ; ) { const next = findFold(arcs); out.push({ arcs, next }); if (!next) return out; arcs = fold(arcs, next); }
}
function bent(p: Pt, q: Pt, bend: number, r: number): Pt[] {
  if (p === q) {
    const d = Math.hypot(p.x, p.y) || 1;
    const [ex, ey] = [p.x / d, p.y / d];
    const f = Math.atan2(-ey, -ex);
    return Array.from({ length: 33 }, (_, i) => ({ x: p.x + r * ex + r * Math.cos(f + (i * Math.PI) / 16), y: p.y + r * ey + r * Math.sin(f + (i * Math.PI) / 16) }));
  }
  return Array.from({ length: 25 }, (_, i) => { const k = i / 24; const h = 4 * k * (1 - k) * bend; return { x: p.x + k * (q.x - p.x) - h * (q.y - p.y), y: p.y + k * (q.y - p.y) + h * (q.x - p.x) }; });
}
/** Folding the generators of a subgroup of a free group into its graph. */
export function SubgroupFolder() {
  const [src, setSrc] = useState(SETS[0]);
  const [k, setK] = useState(0);
  const words = src.split(/[^abAB]+/).map(reduced).filter(Boolean);
  const size = words.join("").length;
  const all = stages(size <= 18 ? words : []);
  const now = Math.min(k, all.length - 1);
  const { arcs, next } = all[now];
  const pts = [...new Set([0, ...arcs.flatMap((e) => [e.u, e.v])])].sort((a, b) => a - b);
  const at = new Map(pts.map((v, i) => { const f = Math.PI / 2 - (2 * Math.PI * i) / pts.length; const r = pts.length === 1 ? 0.4 : pts.length < 4 ? 1.2 : 1.75; return [v, { x: r * Math.cos(f), y: r * Math.sin(f) }] as [number, Pt]; }));
  const rank = arcs.length - pts.length + 1;
  const full = pts.every((v) => ["a", "b"].every((l) => arcs.some((e) => e.l === l && e.u === v) && arcs.some((e) => e.l === l && e.v === v)));
  const name = (v: number) => pts.indexOf(v) + 1;
  const twin = (i: number) => arcs.slice(0, i).filter((e) => e.l === arcs[i].l && e.u === arcs[i].u && e.v === arcs[i].v).length;
  const choose = (v: string) => { setSrc(v); setK(0); };
  const say = size > 18 ? "Please use at most 18 letters in all."
    : next ? `${now === 0 ? "One closed walk for each generator. " : ""}Two edges ${arcs[next[0]].l} ${arcs[next[0]].u === arcs[next[1]].u ? `begin at the point ${name(arcs[next[0]].u)}` : `end at the point ${name(arcs[next[0]].v)}`}: they are drawn heavily and will be glued.`
      : arcs.length === 0 ? "No generators: the trivial subgroup, one point."
        : `Nothing can be folded any more. ${pts.length} ${pts.length === 1 ? "point" : "points"}, ${arcs.length} ${arcs.length === 1 ? "edge" : "edges"}: the subgroup is free of rank ${rank}. ${full ? `Every point has all four directions, so the index is ${pts.length}.` : "Some point lacks a direction, so the index is infinite."}`;
  return (
    <Viz label="folding a subgroup">
      <Controls>
        <label className="formula-label">
          <span className="stepper-label">Generators (A, B for the inverses)</span>
          <input className="formula-field" value={src} spellCheck={false} maxLength={40} onChange={(e) => choose(e.target.value)} />
        </label>
      </Controls>
      <Controls>
        {SETS.map((v) => <button key={v} type="button" className="viz-button" onClick={() => choose(v)}>{v}</button>)}
      </Controls>
      <Controls>
        <button type="button" className="viz-button" disabled={!next} onClick={() => setK(now + 1)}>Fold once</button>
        <button type="button" className="viz-button" onClick={() => setK(0)}>Unfold all</button>
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.6} ymax={2.8} width={500} label="The graph of the subgroup">
        {(s) => (
          <>
            {arcs.map((e, i) => {
              const hot = next !== null && next.includes(i);
              const line = bent(at.get(e.u)!, at.get(e.v)!, (e.l === "a" ? 0.1 : 0.24) + 0.16 * twin(i), (e.l === "a" ? 0.3 : 0.44) + 0.12 * twin(i));
              const [p, q] = [line[11], line[13]];
              const f = (Math.atan2(s.y(q.y) - s.y(p.y), s.x(q.x) - s.x(p.x)) * 180) / Math.PI;
              return <g key={i} className={e.l === "a" ? "tone-a" : "tone-b"}><Trace pts={line} s={s} cls={e.l === "a" ? "tone-a" : "tone-b"} width={hot ? 6 : 2.4} /><path d="M -7 -6 L 7 0 L -7 6 Z" fill="currentColor" transform={`translate(${s.x(line[12].x)} ${s.y(line[12].y)}) rotate(${f})`} /></g>;
            })}
            {pts.map((v) => <g key={v}><circle cx={s.x(at.get(v)!.x)} cy={s.y(at.get(v)!.y)} r={12} fill="var(--canvas)" stroke="currentColor" strokeWidth={v === 0 ? 3.4 : 1.4} /><text x={s.x(at.get(v)!.x)} y={s.y(at.get(v)!.y) + 4} textAnchor="middle" fontSize={12} fill="currentColor">{name(v)}</text></g>)}
          </>
        )}
      </Stage>
      <Readout>{say}</Readout>
    </Viz>
  );
}
