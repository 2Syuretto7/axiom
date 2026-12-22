"use client";

import { useState } from "react";
import { Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

const K3 = Math.sqrt(3);
const VS: Pt[] = [{ x: -2, y: -K3 }, { x: 0, y: -K3 }, { x: 2, y: -K3 }, { x: -3, y: 0 }, { x: -1, y: 0 }, { x: 1, y: 0 }, { x: 3, y: 0 }, { x: -2, y: K3 }, { x: 0, y: K3 }, { x: 2, y: K3 }];
const TS = [[0, 3, 4], [0, 1, 4], [1, 4, 5], [1, 2, 5], [2, 5, 6], [3, 4, 7], [4, 7, 8], [4, 5, 8], [5, 8, 9], [5, 6, 9]];
const TREE = ["0,1", "1,2", "0,3", "3,4", "4,5", "5,6", "3,7", "7,8", "8,9"];
const ES = [...new Set(TS.flatMap(([a, b, c]) => [`${a},${b}`, `${b},${c}`, `${a},${c}`]))].sort();
const GEN = new Map(ES.filter((e) => !TREE.includes(e)).map((e, i) => [e, "abcdefghij"[i]]));
type W = string[];
const inv = (w: W): W => [...w].reverse().map((l) => (l === l.toLowerCase() ? l.toUpperCase() : l.toLowerCase()));
const cut = (w: W): W => w.reduce<W>((o, l) => (o.length && inv([l])[0] === o[o.length - 1] ? o.slice(0, -1) : [...o, l]), []);
const put = (w: W, g: string, by: W): W => cut(w.flatMap((l) => (l === g ? by : l === g.toUpperCase() ? inv(by) : [l])));
const print = (w: W) => (w.length ? w.map((l) => (l === l.toLowerCase() ? l : `${l.toLowerCase()}⁻¹`)).join("") : "1");
/** Solve the relations of the filled triangles, one generator at a time. */
function solve(full: boolean[]) {
  let val: Record<string, W> = Object.fromEntries(ES.map((e) => [e, GEN.has(e) ? [GEN.get(e)!] : []]));
  for (let round = 0; round < 12; round++) for (let k = 0; k < TS.length; k++) {
    if (!full[k]) continue;
    const [a, b, c] = TS[k];
    const r = cut([...val[`${a},${b}`], ...val[`${b},${c}`], ...inv(val[`${a},${c}`])]);
    const i = r.map((l) => l.toLowerCase()).reduce((best, l, j, all) => (all.filter((q) => q === l).length === 1 ? j : best), -1);
    if (i < 0) continue;
    const g = r[i].toLowerCase();
    const rest = cut([...r.slice(i + 1), ...r.slice(0, i)]);
    const by = r[i] === g ? inv(rest) : rest;
    val = Object.fromEntries(ES.map((e) => [e, put(val[e], g, by)]));
  }
  return val;
}
/** Generators for the edges outside a tree, relations for the triangles. */
export function EdgeGroup() {
  const [full, setFull] = useState<boolean[]>(TS.map((_, i) => ![2, 6].includes(i)));
  const val = solve(full);
  const left = [...new Set(Object.values(val).flat().map((l) => l.toLowerCase()))].sort();
  const flip = (k: number) => setFull(full.map((v, j) => (j === k ? !v : v)));
  const mid = (e: string): Pt => { const [a, b] = e.split(",").map((i) => VS[Number(i)]); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  return (
    <Viz label="the group read from edges and triangles">
      <Controls>
        <button type="button" className="viz-button" onClick={() => setFull(TS.map(() => true))}>Fill all</button>
        <button type="button" className="viz-button" onClick={() => setFull(TS.map(() => false))}>Empty all</button>
      </Controls>
      <Stage xmin={-3.5} xmax={3.5} ymin={-2.3} ymax={2.3} width={620} label="Ten triangles in the plane; click to fill or empty one">
        {(s) => (
          <>
            {TS.map((t, k) => <g key={k} role="button" tabIndex={0} aria-label={`triangle ${t.join(" ")}, ${full[k] ? "filled" : "empty"}`} style={{ cursor: "pointer" }} onClick={() => flip(k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(k); } }}><Poly pts={t.map((v) => VS[v])} s={s} cls="tone-a" fill="currentColor" opacity={full[k] ? 0.22 : 0.001} width={0} /></g>)}
            <g pointerEvents="none">
              {ES.map((e) => { const [a, b] = e.split(",").map((i) => VS[Number(i)]); return <Seg key={e} a={a} b={b} s={s} width={TREE.includes(e) ? 5 : 1.3} />; })}
              {ES.filter((e) => GEN.has(e)).map((e) => { const p = mid(e); const t = print(val[e]); const w = 12 + 6 * t.replace(/⁻¹/g, "'").length; return <g key={e} className={val[e].length ? "tone-c" : ""}><rect x={s.x(p.x) - w / 2} y={s.y(p.y) - 9} width={w} height={18} rx={4} fill="var(--canvas)" /><text x={s.x(p.x)} y={s.y(p.y) + 4} textAnchor="middle" fontSize={13} fill="currentColor">{t}</text></g>; })}
              {VS.map((p, k) => <g key={k}><circle cx={s.x(p.x)} cy={s.y(p.y)} r={10} fill="var(--canvas)" stroke="currentColor" /><text x={s.x(p.x)} y={s.y(p.y) + 4} textAnchor="middle" fontSize={11} fill="currentColor">{k}</text></g>)}
            </g>
          </>
        )}
      </Stage>
      <Readout>{`${GEN.size} edges outside the tree, ${full.filter(Boolean).length} relations. ${left.length ? `Each edge from the smaller to the larger number carries its value. The generators left are ${left.join(", ")}: the group is free of rank ${left.length}.` : "Every edge has become 1: the space is simply connected."}`}</Readout>
    </Viz>
  );
}
