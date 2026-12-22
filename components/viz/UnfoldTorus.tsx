"use client";

import { useState } from "react";
import { Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";

type Cell = { x: number; y: number; up: boolean };
const Q3 = Math.sqrt(3) / 2;
const spot = (x: number, y: number): Pt => ({ x: x + y / 2, y: y * Q3 });
const num = (x: number, y: number) => (((x + 3 * y) % 7) + 7) % 7;
const corners = (c: Cell): [number, number][] => (c.up ? [[c.x, c.y], [c.x + 1, c.y], [c.x, c.y + 1]] : [[c.x + 1, c.y], [c.x + 1, c.y + 1], [c.x, c.y + 1]]);
const mates = (c: Cell): Cell[] => (c.up ? [{ x: c.x, y: c.y - 1, up: false }, { x: c.x, y: c.y, up: false }, { x: c.x - 1, y: c.y, up: false }] : [{ x: c.x + 1, y: c.y, up: true }, { x: c.x, y: c.y + 1, up: true }, { x: c.x, y: c.y, up: true }]);
const id = (c: Cell) => num(c.x, c.y) + (c.up ? 0 : 7);
const eq = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y && a.up === b.up;
/** Lay the fourteen triangles of a torus with seven corners beside each other. */
export function UnfoldTorus() {
  const [cells, setCells] = useState<Cell[]>([{ x: 0, y: 0, up: true }]);
  const used = new Set(cells.map(id));
  const rim = cells.flatMap((c) => mates(c).map((m, i) => ({ c, m, i }))).filter((e) => !cells.some((o) => eq(o, e.m)));
  const free = rim.filter((e) => !used.has(id(e.m)));
  const add = (m: Cell) => setCells([...cells, m]);
  const auto = () => { const near = [...free].sort((p, q) => Math.hypot(spot(p.m.x, p.m.y).x, spot(p.m.x, p.m.y).y) - Math.hypot(spot(q.m.x, q.m.y).x, spot(q.m.x, q.m.y).y)); if (near.length) add(near[0].m); };
  const P = cells.flatMap((c) => corners(c).map(([x, y]) => spot(x, y)));
  const [x0, x1, y0, y1] = [Math.min(...P.map((p) => p.x)), Math.max(...P.map((p) => p.x)), Math.min(...P.map((p) => p.y)), Math.max(...P.map((p) => p.y))];
  const half = Math.max(2.3, (y1 - y0) / 2 + 0.5, ((x1 - x0) / 2 + 0.5) / 1.5);
  const mid = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  const ends = (e: { c: Cell; i: number }) => { const k = corners(e.c); return [k[e.i], k[(e.i + 1) % 3]]; };
  const seen = new Map<string, Pt>();
  cells.forEach((c) => corners(c).forEach(([x, y]) => seen.set(`${x},${y}`, { x, y })));
  const press = (m: Cell) => ({ role: "button", tabIndex: 0, style: { cursor: "pointer" }, onClick: () => add(m), onKeyDown: (ev: { key: string; preventDefault: () => void }) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); add(m); } } });
  return (
    <Viz label="laying a torus out on the table">
      <Controls>
        <button type="button" className="viz-button" disabled={!free.length} onClick={auto}>Lay one triangle</button>
        <button type="button" className="viz-button" onClick={() => setCells([{ x: 0, y: 0, up: true }])}>Start again</button>
      </Controls>
      <Stage xmin={mid.x - 1.5 * half} xmax={mid.x + 1.5 * half} ymin={mid.y - half} ymax={mid.y + half} width={600} label="Triangles with numbered corners laid beside each other">
        {(s) => (
          <>
            {cells.map((c, i) => <Poly key={i} pts={corners(c).map(([x, y]) => spot(x, y))} s={s} fill="currentColor" opacity={i === cells.length - 1 && i ? 0.2 : 0.08} width={1} />)}
            {rim.map((e, i) => { const [p, q] = ends(e).map(([x, y]) => spot(x, y)); const open = !used.has(id(e.m)); return open ? <g key={i} {...press(e.m)} aria-label={`edge ${ends(e).map(([x, y]) => num(x, y)).join(" ")}`} className="tone-a"><Seg a={p} b={q} s={s} width={5} /><line x1={s.x(p.x)} y1={s.y(p.y)} x2={s.x(q.x)} y2={s.y(q.y)} stroke="transparent" strokeWidth={20} /></g> : <Seg key={i} a={p} b={q} s={s} cls="tone-c" width={5} />; })}
            {[...seen.values()].map((v, i) => { const p = spot(v.x, v.y); return <g key={i} pointerEvents="none"><circle cx={s.x(p.x)} cy={s.y(p.y)} r={10} fill="var(--canvas)" stroke="currentColor" /><text x={s.x(p.x)} y={s.y(p.y) + 4} textAnchor="middle" fontSize={11} fill="currentColor">{num(v.x, v.y)}</text></g>; })}
          </>
        )}
      </Stage>
      <Readout>{`${cells.length} of 14 triangles, a polygon with ${rim.length} edges. ${free.length ? "Click on a blue edge to lay its neighbour beside it. At a red edge the neighbour lies already somewhere else: this edge has its partner on the outside." : `All triangles are laid. The ${rim.length} edges are glued in ${rim.length / 2} pairs with the same end numbers.`}`}</Readout>
    </Viz>
  );
}
