"use client";

import { useState } from "react";
import { Circ, Dot, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type Solid = { label: string; v: [number, number][]; e: [number, number, number, number][]; f: [number, number][] };
/** Planar pictures of polyhedra. An edge is [vertex, vertex, face, face]; face 0 is the outside. */
const SOLIDS: Record<string, Solid> = {
  cube: {
    label: "cube",
    v: [[-2, -2], [2, -2], [2, 2], [-2, 2], [-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
    e: [[0, 1, 0, 1], [1, 2, 0, 2], [2, 3, 0, 3], [3, 0, 0, 4], [4, 5, 5, 1], [5, 6, 5, 2], [6, 7, 5, 3], [7, 4, 5, 4], [0, 4, 4, 1], [1, 5, 1, 2], [2, 6, 2, 3], [3, 7, 3, 4]],
    f: [[0, 0], [0, -1.4], [1.4, 0], [0, 1.4], [-1.4, 0], [0, 0]],
  },
  tetra: {
    label: "tetrahedron",
    v: [[-2.1, -1.6], [2.1, -1.6], [0, 2.1], [0, -0.3]],
    e: [[0, 1, 0, 1], [1, 2, 0, 2], [2, 0, 0, 3], [0, 3, 3, 1], [1, 3, 1, 2], [2, 3, 2, 3]],
    f: [[0, 0], [0, -1.15], [0.75, 0.1], [-0.75, 0.1]],
  },
  prism: {
    label: "prism",
    v: [[-2.2, -1.7], [2.2, -1.7], [0, 2.2], [-0.8, -0.7], [0.8, -0.7], [0, 0.7]],
    e: [[0, 1, 0, 1], [1, 2, 0, 2], [2, 0, 0, 3], [3, 4, 4, 1], [4, 5, 4, 2], [5, 3, 4, 3], [0, 3, 3, 1], [1, 4, 1, 2], [2, 5, 2, 3]],
    f: [[0, 0], [0, -1.25], [0.95, 0.35], [-0.95, 0.35], [0, -0.25]],
  },
};
/** How many pieces a graph on n vertices has, and whether it contains a closed path. */
function survey(n: number, edges: [number, number][]) {
  const root = Array.from({ length: n }, (_, i) => i);
  const find = (a: number): number => (root[a] === a ? a : find(root[a]));
  let loop = false;
  let pieces = n;
  for (const [a, b] of edges) {
    const [p, q] = [find(a), find(b)];
    if (p === q) loop = true;
    else {
      root[p] = q;
      pieces--;
    }
  }
  return { loop, pieces };
}
/** Choose a spanning tree of edges; the edges left over join the faces in a tree of their own. */
export function TreeCotree() {
  const [name, setName] = useState("cube");
  const [on, setOn] = useState<number[]>([0, 1, 8]);
  const g = SOLIDS[name];
  const tree = g.e.filter((_, i) => on.includes(i));
  const rest = g.e.filter((_, i) => !on.includes(i));
  const t = survey(g.v.length, tree.map(([a, b]) => [a, b]));
  const d = survey(g.f.length, rest.map(([, , a, b]) => [a, b]));
  const spanning = !t.loop && t.pieces === 1;
  const at = (i: number): Pt => ({ x: g.v[i][0], y: g.v[i][1] });
  const flip = (i: number) => setOn(on.includes(i) ? on.filter((j) => j !== i) : [...on, i]);
  return (
    <Viz label="a tree of edges and a tree of faces">
      <Controls>
        <Choice label="polyhedron" options={Object.keys(SOLIDS).map((v) => ({ value: v, label: SOLIDS[v].label }))} value={name} onChange={(v) => { setName(v); setOn([]); }} />
      </Controls>
      <Stage xmin={-3.2} xmax={3.2} ymin={-2.8} ymax={2.8} width={460} label="Flat picture of a polyhedron, with edges that can be chosen">
        {(s) => (
          <>
            <Circ c={{ x: 0, y: 0 }} r={2.72} s={s} cls="tone-c" dash="3 6" width={1} />
            {g.e.map(([a, b, p, q], i) => {
              if (on.includes(i)) return null;
              const m = { x: (at(a).x + at(b).x) / 2, y: (at(a).y + at(b).y) / 2 };
              const h = Math.hypot(m.x, m.y) || 1;
              const spot = (k: number): Pt => (k === 0 ? { x: (m.x / h) * 2.72, y: (m.y / h) * 2.72 } : { x: g.f[k][0], y: g.f[k][1] });
              return <polyline key={`d${i}`} className="tone-c" points={[spot(p), m, spot(q)].map((r) => `${s.x(r.x)},${s.y(r.y)}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="5 4" />;
            })}
            {g.f.slice(1).map((r, i) => <circle key={i} className="tone-c" cx={s.x(r[0])} cy={s.y(r[1])} r={4.5} fill="currentColor" />)}
            {g.e.map(([a, b], i) => (
              <g key={i} role="button" tabIndex={0} aria-pressed={on.includes(i)} aria-label={`Edge ${i + 1}`} style={{ cursor: "pointer" }} onClick={() => flip(i)} onKeyDown={(k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); flip(i); } }}>
                <line x1={s.x(at(a).x)} y1={s.y(at(a).y)} x2={s.x(at(b).x)} y2={s.y(at(b).y)} stroke="transparent" strokeWidth={18} />
                <Seg a={at(a)} b={at(b)} s={s} cls={on.includes(i) ? "tone-a" : ""} width={on.includes(i) ? 5 : 1.2} />
              </g>
            ))}
            {g.v.map((_, i) => <Dot key={i} p={at(i)} s={s} />)}
          </>
        )}
      </Stage>
      <Readout>
        {spanning
          ? `The ${tree.length} chosen edges form a spanning tree: V − 1 = ${tree.length}. The ${rest.length} other edges join the ${g.f.length} faces in a tree as well: F − 1 = ${rest.length}. Together E = ${g.e.length} = (V − 1) + (F − 1), so V − E + F = 2.`
          : t.loop
            ? `The chosen edges contain a closed path, which cuts the surface: the faces inside it have lost their connection with those outside (${d.pieces} separate groups of faces). Remove an edge of the closed path.`
            : `Chosen edges: ${tree.length}. They leave the ${g.v.length} vertices in ${t.pieces} pieces, and the red network of faces still has closed paths. Click more edges, without closing a path.`}
      </Readout>
    </Viz>
  );
}
