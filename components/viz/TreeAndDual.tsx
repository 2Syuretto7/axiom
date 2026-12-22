"use client";

import { useState } from "react";
import { Label, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const M = 4;
const KIND: Record<string, { label: string; chi: number }> = { sphere: { label: "sphere", chi: 2 }, torus: { label: "torus", chi: 0 }, klein: { label: "Klein bottle", chi: 0 }, proj: { label: "projective plane", chi: 1 } };
const ix = (i: number, j: number) => j * (M + 1) + i;
const root = (p: number[], i: number): number => (p[i] === i ? i : root(p, p[i]));
const pair = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);
/** The glued grid: classes of corners, edges with their copies, triangles. */
function net(kind: string) {
  const p = Array.from({ length: (M + 1) ** 2 }, (_, i) => i);
  const sides: [(i: number) => number, (i: number) => number][] = kind === "sphere" ? [[(i) => ix(i, 0), (i) => ix(M, M - i)], [(i) => ix(0, i), (i) => ix(M - i, M)]] : [[(i) => ix(0, i), (i) => ix(M, kind === "proj" ? M - i : i)], [(i) => ix(i, 0), (i) => ix(kind === "torus" ? i : M - i, M)]];
  const same = new Map<string, string>();
  for (const [f, g] of sides) for (let i = 0; i <= M; i++) { p[root(p, f(i))] = root(p, g(i)); if (i < M) same.set(pair(g(i), g(i + 1)), pair(f(i), f(i + 1))); }
  const tris: number[][] = [];
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
    const [a, b, c, d] = [ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)];
    const turn = kind === "sphere" ? (i === M - 1 && j === 0) || (i === 0 && j === M - 1) : kind === "proj" && i === 0 && j === M - 1;
    if (turn) tris.push([a, b, d], [b, c, d]); else tris.push([a, b, c], [a, c, d]);
  }
  const edges = new Map<string, { copies: string[]; tri: number[] }>();
  tris.forEach((t, k) => [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach(([a, b]) => { const raw = pair(a, b); const key = same.get(raw) ?? raw; const e = edges.get(key) ?? { copies: [], tri: [] }; e.tri.push(k); e.copies.push(raw); edges.set(key, e); }));
  return { cls: p.map((_, i) => root(p, i)), tris, edges: [...edges.values()] };
}
/** A maximal tree and the graph through the triangles that does not cross it. */
export function TreeAndDual() {
  const [kind, setKind] = useState("torus");
  const [seed, setSeed] = useState(1);
  const { cls, tris, edges } = net(kind);
  const order = edges.map((e, i) => ({ e, r: Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1 })).sort((a, b) => a.r - b.r).map((o) => o.e);
  const q = cls.map((_, i) => i);
  const tree = new Set(order.filter((e) => { const [a, b] = e.copies[0].split(",").map((v) => root(q, cls[Number(v)])); if (a === b) return false; q[a] = b; return true; }));
  const at = (v: number): Pt => ({ x: v % (M + 1), y: Math.floor(v / (M + 1)) });
  const mid = (t: number[]): Pt => ({ x: t.reduce((a, v) => a + at(v).x, 0) / 3, y: t.reduce((a, v) => a + at(v).y, 0) / 3 });
  const seg = (raw: string) => raw.split(",").map((v) => at(Number(v)));
  const dual = edges.filter((e) => !tree.has(e));
  const V = new Set(cls).size;
  const loops = dual.length - tris.length + 1;
  return (
    <Viz label="a tree and the graph beside it">
      <Controls>
        <Choice label="surface" options={Object.keys(KIND).map((v) => ({ value: v, label: KIND[v].label }))} value={kind} onChange={setKind} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>Another tree</button>
      </Controls>
      <Stage xmin={-0.5} xmax={4.5} ymin={-0.5} ymax={4.5} width={460} label="A triangulated square with glued sides, a maximal tree and its dual graph">
        {(s) => (
          <>
            {edges.flatMap((e) => e.copies).map((r, i) => { const [a, b] = seg(r); return <Seg key={i} a={a} b={b} s={s} width={0.7} />; })}
            {dual.map((e, i) => e.tri.map((t, k) => { const [a, b] = seg(e.copies[k]); return <Seg key={`${i},${k}`} a={mid(tris[t])} b={{ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }} s={s} cls="tone-c" width={2.6} />; }))}
            {tris.map((t, i) => <circle key={i} cx={s.x(mid(t).x)} cy={s.y(mid(t).y)} r={4} className="tone-c" fill="currentColor" />)}
            {[...tree].flatMap((e) => e.copies).map((r, i) => { const [a, b] = seg(r); return <Seg key={i} a={a} b={b} s={s} width={5} />; })}
            {cls.map((_, v) => <circle key={v} cx={s.x(at(v).x)} cy={s.y(at(v).y)} r={5} fill="currentColor" />)}
            <Label p={{ x: 2, y: kind === "sphere" ? -0.42 : -0.42 }} s={s}>{kind === "sphere" ? "a →" : "b →"}</Label>
            <Label p={{ x: 4.3, y: 1.9 }} s={s}>{kind === "sphere" ? "a ↓" : kind === "proj" ? "a ↓" : "a ↑"}</Label>
            <Label p={{ x: 2, y: 4.25 }} s={s}>{kind === "torus" ? "b →" : "b ←"}</Label>
            <Label p={{ x: -0.3, y: 1.9 }} s={s}>{kind === "sphere" ? "b ↑" : "a ↑"}</Label>
          </>
        )}
      </Stage>
      <Readout>{`V = ${V}, E = ${edges.length}, F = ${tris.length}, V − E + F = ${V - edges.length + tris.length}. The tree uses ${tree.size} edges, the red graph the other ${dual.length}. The red graph has ${tris.length} points, so it contains ${loops === 0 ? "no closed walk: it is a tree, too" : `${loops} independent closed ${loops === 1 ? "walk" : "walks"}`}: always 2 − (V − E + F).`}</Readout>
    </Viz>
  );
}
