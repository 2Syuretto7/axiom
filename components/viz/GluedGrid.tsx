"use client";

import { useState } from "react";
import { type GeoScale, Poly, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Side = "none" | "straight" | "flipped";
const KINDS: Record<string, { label: string; lr: Side; bt: Side }> = {
  square: { label: "square", lr: "none", bt: "none" },
  cylinder: { label: "cylinder", lr: "straight", bt: "none" },
  mobius: { label: "Möbius strip", lr: "flipped", bt: "none" },
  torus: { label: "torus", lr: "straight", bt: "straight" },
  klein: { label: "Klein bottle", lr: "straight", bt: "flipped" },
  proj: { label: "projective plane", lr: "flipped", bt: "flipped" },
};
const find = (p: number[], i: number): number => (p[i] === i ? i : find(p, p[i]));
/** Glue the sides of an m by n grid of triangles; look for simplexes with the same corners. */
function glue(m: number, n: number, lr: Side, bt: Side) {
  const id = (i: number, j: number) => j * (m + 1) + i;
  const p = Array.from({ length: (m + 1) * (n + 1) }, (_, i) => i);
  const join = (a: number, b: number) => { p[find(p, a)] = find(p, b); };
  const R = (j: number) => id(m, lr === "flipped" ? n - j : j);
  const T = (i: number) => id(bt === "flipped" ? m - i : i, n);
  if (lr !== "none") for (let j = 0; j <= n; j++) join(id(0, j), R(j));
  if (bt !== "none") for (let i = 0; i <= m; i++) join(id(i, 0), T(i));
  const names = new Map<number, number>();
  const name = p.map((_, i) => { const r = find(p, i); if (!names.has(r)) names.set(r, names.size + 1); return names.get(r)!; });
  const raw = new Map<string, [number, number]>();
  const key = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);
  const tris: number[][] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
    const [p0, p1, p2, p3] = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)];
    // In the projective plane two opposite corner squares are glued corner to corner: turn one diagonal.
    if (lr === "flipped" && bt === "flipped" && i === 0 && j === n - 1) tris.push([p0, p1, p3], [p1, p2, p3]);
    else tris.push([p0, p1, p2], [p0, p2, p3]);
  }
  for (const t of tris) for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]]) raw.set(key(a, b), [a, b]);
  const same = new Map<string, string>();
  if (lr !== "none") for (let j = 0; j < n; j++) same.set(key(R(j), R(j + 1)), key(id(0, j), id(0, j + 1)));
  if (bt !== "none") for (let i = 0; i < m; i++) same.set(key(T(i), T(i + 1)), key(id(i, 0), id(i + 1, 0)));
  const label = (vs: number[]) => vs.map((v) => name[v]).sort((a, b) => a - b).join(",");
  const byE = new Map<string, Set<string>>();
  for (const [k, e] of raw) { const c = same.get(k) ?? k; const l = label(e); byE.set(l, (byE.get(l) ?? new Set()).add(c)); }
  const byT = new Map<string, number>();
  for (const t of tris) byT.set(label(t), (byT.get(label(t)) ?? 0) + 1);
  const loop = (l: string) => { const v = l.split(","); return new Set(v).size < v.length; };
  const badE = [...raw.values()].filter((e) => loop(label(e)) || byE.get(label(e))!.size > 1);
  const badT = tris.filter((t) => loop(label(t)) || byT.get(label(t))! > 1);
  return { name, tris, edges: [...raw.values()], badE, badT, V: names.size, E: raw.size - same.size, F: tris.length };
}
const W = 5;
/** When does a glued grid give a triangulation of the glued surface? */
export function GluedGrid() {
  const [kind, setKind] = useState("torus");
  const [m, setM] = useState(2);
  const [n, setN] = useState(3);
  const { lr, bt } = KINDS[kind];
  const g = glue(m, n, lr, bt);
  const at = (v: number): Pt => ({ x: ((v % (m + 1)) * W) / m, y: (Math.floor(v / (m + 1)) * W) / n });
  const ok = !g.badE.length && !g.badT.length;
  const head = (p: Pt, d: Pt, cls: string, s: GeoScale) => <Poly pts={[{ x: p.x + 0.2 * d.x, y: p.y + 0.2 * d.y }, { x: p.x - 0.14 * d.x - 0.14 * d.y, y: p.y - 0.14 * d.y + 0.14 * d.x }, { x: p.x - 0.14 * d.x + 0.14 * d.y, y: p.y - 0.14 * d.y - 0.14 * d.x }]} s={s} cls={cls} fill="currentColor" opacity={1} width={0.5} />;
  return (
    <Viz label="triangulating a glued square">
      <Controls>
        <Choice label="surface" options={Object.keys(KINDS).map((v) => ({ value: v, label: KINDS[v].label }))} value={kind} onChange={setKind} />
        <Stepper label="columns" value={m} min={1} max={6} onChange={setM} />
        <Stepper label="rows" value={n} min={1} max={6} onChange={setN} />
      </Controls>
      <Stage xmin={-0.9} xmax={5.9} ymin={-0.8} ymax={5.8} width={460} label="A square cut into triangles whose corners carry their names after the gluing">
        {(s) => (
          <>
            {g.badT.map((t, i) => <Poly key={i} pts={t.map(at)} s={s} cls="tone-c" fill="currentColor" opacity={0.18} width={0} />)}
            {g.edges.map(([a, b], i) => <Seg key={i} a={at(a)} b={at(b)} s={s} width={1.2} />)}
            {g.badE.map(([a, b], i) => <Seg key={i} a={at(a)} b={at(b)} s={s} cls="tone-c" width={3} />)}
            {lr !== "none" && <>{head({ x: -0.55, y: 2.5 }, { x: 0, y: 1 }, "tone-a", s)}{head({ x: 5.55, y: 2.5 }, { x: 0, y: lr === "flipped" ? -1 : 1 }, "tone-a", s)}</>}
            {bt !== "none" && <><g>{head({ x: 2.5, y: -0.5 }, { x: 1, y: 0 }, "tone-a", s)}{head({ x: 2.2, y: -0.5 }, { x: 1, y: 0 }, "tone-a", s)}</g><g>{head({ x: 2.5, y: 5.5 }, { x: bt === "flipped" ? -1 : 1, y: 0 }, "tone-a", s)}{head({ x: 2.8, y: 5.5 }, { x: bt === "flipped" ? -1 : 1, y: 0 }, "tone-a", s)}</g></>}
            {g.name.map((c, v) => <g key={v}><circle cx={s.x(at(v).x)} cy={s.y(at(v).y)} r={11} fill="var(--canvas)" stroke="currentColor" /><text x={s.x(at(v).x)} y={s.y(at(v).y) + 4} textAnchor="middle" fontSize={12} fill="currentColor">{c}</text></g>)}
          </>
        )}
      </Stage>
      <Readout>{`${ok ? "Different simplexes have different corners: this is a triangulation." : `Not a triangulation. ${g.badE.length ? "Some edges are loops or share both ends with another edge." : "Some triangles share all three corners with another one."}`} After the gluing V = ${g.V}, E = ${g.E}, F = ${g.F}, and V − E + F = ${g.V - g.E + g.F}.`.replace("= -", "= −")}</Readout>
    </Viz>
  );
}
