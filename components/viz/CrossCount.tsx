"use client";

import { useState } from "react";
import { Handle, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const GRAPHS: Record<string, { label: string; names: string[]; edges: [number, number][]; start: Pt[] }> = {
  k4: { label: "four towns", names: ["1", "2", "3", "4"], edges: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], start: [{ x: -1.3, y: 1.2 }, { x: 1.3, y: 1.2 }, { x: 1.3, y: -1.2 }, { x: -1.3, y: -1.2 }] },
  k5: { label: "five towns", names: ["1", "2", "3", "4", "5"], edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]], start: Array.from({ length: 5 }, (_, i) => ({ x: 1.5 * Math.sin((2 * Math.PI * i) / 5), y: 1.5 * Math.cos((2 * Math.PI * i) / 5) })) },
  k33: { label: "houses and utilities", names: ["h₁", "h₂", "h₃", "g", "w", "e"], edges: [[0, 3], [0, 4], [0, 5], [1, 3], [1, 4], [1, 5], [2, 3], [2, 4], [2, 5]], start: [{ x: -1.8, y: 1.1 }, { x: 0, y: 1.1 }, { x: 1.8, y: 1.1 }, { x: -1.8, y: -1.1 }, { x: 0, y: -1.1 }, { x: 1.8, y: -1.1 }] },
};
const turn = (a: Pt, b: Pt, c: Pt) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const hold = (p: Pt): Pt => ({ x: Math.min(2.6, Math.max(-2.6, p.x)), y: Math.min(1.7, Math.max(-1.7, p.y)) });
/** Move the vertices of a graph with straight edges and count the crossings. */
export function CrossCount() {
  const [g, setG] = useState("k4");
  const [pts, setPts] = useState<Pt[]>(GRAPHS.k4.start);
  const [best, setBest] = useState<number | null>(null);
  const G = GRAPHS[g];
  const meetings = (P: Pt[]) => G.edges.flatMap(([a, b], i) => G.edges.slice(i + 1).flatMap(([c, d]) => {
    if (a === c || a === d || b === c || b === d) return [];
    const [u, v] = [turn(P[c], P[d], P[a]), turn(P[c], P[d], P[b])];
    if (u * v >= 0 || turn(P[a], P[b], P[c]) * turn(P[a], P[b], P[d]) >= 0) return [];
    const k = u / (u - v);
    return [{ x: P[a].x + k * (P[b].x - P[a].x), y: P[a].y + k * (P[b].y - P[a].y) }];
  }));
  const X = meetings(pts);
  const least = Math.min(best ?? X.length, X.length);
  const move = (i: number, p: Pt) => { const q = pts.map((o, j) => (j === i ? hold(p) : o)); setPts(q); setBest(Math.min(least, meetings(q).length)); };
  const pick = (v: string) => { setG(v); setPts(GRAPHS[v].start); setBest(null); };
  return (
    <Viz label="counting crossings">
      <Controls>
        <Choice label="graph" options={Object.keys(GRAPHS).map((v) => ({ value: v, label: GRAPHS[v].label }))} value={g} onChange={pick} />
        <button type="button" className="viz-button" onClick={() => pick(g)}>Start again</button>
      </Controls>
      <Stage xmin={-2.9} xmax={2.9} ymin={-2} ymax={2} width={560} label="A graph with movable vertices">
        {(s) => (
          <>
            {G.edges.map(([a, b], i) => <Seg key={i} a={pts[a]} b={pts[b]} s={s} width={2} />)}
            {X.map((p, i) => <circle key={i} className="tone-c" cx={s.x(p.x)} cy={s.y(p.y)} r={6} fill="none" stroke="currentColor" strokeWidth={2.4} />)}
            {pts.map((p, i) => <g key={i} className={g === "k33" && i > 2 ? "tone-c" : "tone-a"}><Handle p={p} s={s} name={G.names[i]} onMove={(q) => move(i, q)} constrain={hold} /></g>)}
          </>
        )}
      </Stage>
      <Readout>{`Crossings now: ${X.length}. Fewest so far: ${least}. ${X.length === 0 ? "This graph lies in the plane without crossings." : g === "k4" ? "Move one town into the triangle of the others." : least === 1 ? "One crossing is the best possible: this is the theorem." : "You can do better."}`}</Readout>
    </Viz>
  );
}
