"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, Seg, Stage } from "./geo";
import { Readout, Viz } from "./parts";

const round = (p: Pt): Pt => ({ x: Math.min(4, Math.max(-4, Math.round(p.x))), y: Math.min(3, Math.max(-3, Math.round(p.y))) });
const mod = (a: number, m: number) => ((a % m) + m) % m;
/** Two vectors of the lattice: which points do their integer combinations reach? */
export function BasisOfLattice() {
  const [a, setA] = useState<Pt>({ x: 2, y: 1 });
  const [b, setB] = useState<Pt>({ x: 1, y: 2 });
  const d = a.x * b.y - a.y * b.x;
  const dots = Array.from({ length: 9 * 7 }, (_, i) => ({ x: (i % 9) - 4, y: Math.floor(i / 9) - 3 }));
  const reach = (p: Pt) => (d ? mod(p.x * b.y - p.y * b.x, Math.abs(d)) === 0 && mod(a.x * p.y - a.y * p.x, Math.abs(d)) === 0 : dots.length === 0 || Array.from({ length: 17 * 17 }, (_, i) => [(i % 17) - 8, Math.floor(i / 17) - 8]).some(([m, n]) => m * a.x + n * b.x === p.x && m * a.y + n * b.y === p.y));
  const o = { x: 0, y: 0 };
  const lines = d ? Array.from({ length: 41 }, (_, i) => i - 20) : [];
  return (
    <Viz label="two vectors of the lattice">
      <Stage xmin={-4.5} xmax={4.5} ymin={-3.5} ymax={3.5} width={540} label="The lattice of integer points with two vectors">
        {(s) => (
          <>
            <g opacity={0.35}>
              {lines.map((k) => <g key={k}><Seg a={{ x: k * b.x - 40 * a.x, y: k * b.y - 40 * a.y }} b={{ x: k * b.x + 40 * a.x, y: k * b.y + 40 * a.y }} s={s} width={0.8} /><Seg a={{ x: k * a.x - 40 * b.x, y: k * a.y - 40 * b.y }} b={{ x: k * a.x + 40 * b.x, y: k * a.y + 40 * b.y }} s={s} width={0.8} /></g>)}
            </g>
            {d !== 0 && <Poly pts={[o, a, { x: a.x + b.x, y: a.y + b.y }, b]} s={s} cls="tone-a" fill="currentColor" opacity={0.2} width={0} />}
            {dots.map((p, i) => (reach(p) ? <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={5} fill="currentColor" /> : <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={3.4} fill="var(--canvas)" stroke="currentColor" opacity={0.6} />))}
            <Seg a={o} b={a} s={s} cls="tone-a" width={3.2} />
            <Seg a={o} b={b} s={s} cls="tone-c" width={3.2} />
            <Handle p={a} s={s} name="a" onMove={(p) => setA(round(p))} constrain={round} />
            <g className="tone-c"><Handle p={b} s={s} name="b" onMove={(p) => setB(round(p))} constrain={round} /></g>
          </>
        )}
      </Stage>
      <Readout>{`a = (${a.x}, ${a.y}), b = (${b.x}, ${b.y}), area of the parallelogram ${Math.abs(d)}. ${d === 0 ? "The two vectors are dependent: the sum of the two groups is not direct." : Math.abs(d) === 1 ? "Every point is reached in exactly one way: a and b form a basis." : `Only one point in ${Math.abs(d)} is reached. The vectors are independent, but they are not a basis of the lattice.`}`.replace(/-(\d)/g, "−$1")}</Readout>
    </Viz>
  );
}
