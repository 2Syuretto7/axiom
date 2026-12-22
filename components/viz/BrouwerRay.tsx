"use client";

import { useState } from "react";
import { Circ, Dot, Handle, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const disc = (p: Pt): Pt => { const r = Math.hypot(p.x, p.y); return r <= 1 ? p : { x: p.x / r, y: p.y / r }; };
const grid: Pt[] = Array.from({ length: 81 }, (_, i) => ({ x: -1 + (i % 9) / 4, y: -1 + Math.floor(i / 9) / 4 })).filter((p) => Math.hypot(p.x, p.y) <= 1.001);
/** A map of the disc into itself, and the ray from f(x) through x. */
export function BrouwerRay() {
  const [turn, setTurn] = useState(60);
  const [d, setD] = useState(0.3);
  const [x, setX] = useState<Pt>({ x: -0.3, y: 0.55 });
  const a = (turn * Math.PI) / 180;
  const c = 1 - d;
  const f = (p: Pt): Pt => ({ x: d + c * (Math.cos(a) * p.x - Math.sin(a) * p.y), y: c * (Math.sin(a) * p.x + Math.cos(a) * p.y) });
  const [p, q] = [1 - c * Math.cos(a), -c * Math.sin(a)];
  const m = p * p + q * q;
  const every = m < 1e-9;
  const fix: Pt = every ? { x: 0, y: 0 } : { x: (d * p) / m, y: (-d * q) / m };
  const y = f(x);
  const v = { x: x.x - y.x, y: x.y - y.y };
  const L = v.x * v.x + v.y * v.y;
  const b = x.x * v.x + x.y * v.y;
  const lam = L < 1e-8 ? 0 : (-b + Math.sqrt(Math.max(0, b * b + L * (1 - x.x * x.x - x.y * x.y)))) / L;
  const r = { x: x.x + lam * v.x, y: x.y + lam * v.y };
  const near = L < 1e-4;
  return (
    <Viz label="a map of the disc into itself">
      <Controls>
        <Stepper label="turn in degrees" value={turn} min={0} max={180} step={15} onChange={setTurn} />
        <Stepper label="shift" value={d} min={0} max={1} step={0.1} onChange={setD} format={(w) => w.toFixed(1)} />
        <button type="button" className="viz-button" onClick={() => setX(fix)}>Go to a fixed point</button>
      </Controls>
      <Stage xmin={-1.45} xmax={1.45} ymin={-1.2} ymax={1.2} width={480} label="Arrows from points of the disc to their images, and the ray from f(x) through x">
        {(s) => (
          <>
            <Circ c={{ x: 0, y: 0 }} r={1} s={s} />
            {grid.map((g, i) => { const h = f(g); return <g key={i} opacity={0.55}><Seg a={g} b={{ x: g.x + 0.45 * (h.x - g.x), y: g.y + 0.45 * (h.y - g.y) }} s={s} width={1.3} /><circle cx={s.x(g.x)} cy={s.y(g.y)} r={2.2} fill="currentColor" /></g>; })}
            {!near && <Seg a={y} b={r} s={s} cls="tone-c" width={2.4} />}
            {!near && <g className="tone-c"><Dot p={y} s={s} name="f(x)" /></g>}
            {!near && <Dot p={r} s={s} name="r(x)" />}
            <Handle p={x} s={s} name="x" onMove={(w) => setX(disc(w))} constrain={disc} />
          </>
        )}
      </Stage>
      <Readout>{every ? "Every point is fixed: there is no ray at all." : near ? "Here f(x) = x. No ray is defined, and this is the place where the retraction onto the edge breaks down." : `The distance from x to f(x) is ${Math.sqrt(L).toFixed(2)}. The ray from f(x) through x meets the edge in r(x). If x lies on the edge, r(x) = x.`}</Readout>
    </Viz>
  );
}
