"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

type Move = (p: Pt, m: number, n: number) => Pt[];
const GROUPS: Record<string, { label: string; move: Move; region: Pt[]; say: string }> = {
  torus: { label: "two translations", move: (p, m, n) => [{ x: p.x + m, y: p.y + n }], region: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], say: "Left side glued to right side, bottom to top, both straight: the orbit space is a torus." },
  klein: { label: "a translation and a glide reflection", move: (p, m, n) => [{ x: p.x + m, y: (m % 2 ? 1 - p.y : p.y) + n }], region: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }], say: "Bottom glued to top straight, the left side to the right side upside down: the orbit space is a Klein bottle." },
  sphere: { label: "three half-turns", move: (p, m, n) => [{ x: p.x + m, y: p.y + n }, { x: -p.x + m, y: -p.y + n }], region: [{ x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 0.5, y: 1 }, { x: 0, y: 1 }], say: "Bottom glued to top; the left and the right side are each folded at the middle. The orbit space is a sphere, like a pillow with four corners. The corners come from the centres of the half-turns." },
  plane: { label: "two glide reflections, crosswise", move: (p, m, n) => [{ x: p.x + m, y: p.y + n }, { x: -p.x + m, y: -p.y + n }, { x: p.x + 0.5 + m, y: 0.5 - p.y + n }, { x: 0.5 - p.x + m, y: p.y + 0.5 + n }], region: [{ x: 0, y: 0 }, { x: 0.5, y: 0 }, { x: 0.5, y: 0.5 }, { x: 0, y: 0.5 }], say: "Opposite points of the boundary of the square are glued: the orbit space is a projective plane. Two points of it, the corners, come from centres of half-turns." },
};
/** The orbit of a point under a discrete group of motions of the plane. */
export function PlaneOrbits() {
  const [g, setG] = useState("torus");
  const [p, setP] = useState<Pt>({ x: 0.3, y: 0.2 });
  const { move, region, say } = GROUPS[g];
  const span = Array.from({ length: 11 }, (_, i) => i - 5);
  const all = (f: (m: number, n: number) => Pt[][]) => span.flatMap((m) => span.flatMap((n) => f(m, n)));
  const flag: Pt[] = [p, { x: p.x, y: p.y + 0.16 }, { x: p.x + 0.12, y: p.y + 0.12 }, { x: p.x, y: p.y + 0.08 }];
  const copies = (shape: Pt[]) => all((m, n) => {
    const moved = shape.map((q) => move(q, m, n));
    return moved[0].map((_, k) => moved.map((r) => r[k]));
  });
  const cx = region.reduce((t, q) => t + q.x, 0) / 4;
  const cy = region.reduce((t, q) => t + q.y, 0) / 4;
  const shade = region.map((q) => ({ x: cx + (q.x - cx) * 0.999, y: cy + (q.y - cy) * 0.999 }));
  const seen = (sh: Pt[]) => sh.some((q) => Math.abs(q.x) < 2.3 && Math.abs(q.y) < 1.8);
  return (
    <Viz label="one point, one orbit">
      <Controls><Choice label="group" options={Object.keys(GROUPS).map((v) => ({ value: v, label: GROUPS[v].label }))} value={g} onChange={setG} /></Controls>
      <Stage xmin={-2} xmax={2} ymin={-1.5} ymax={1.5} width={560} label="The plane tiled by copies of a fundamental region, with the orbit of a point">
        {(s) => (
          <>
            {copies(shade).filter(seen).map((q, i) => <Poly key={i} pts={q} s={s} width={0.5} />)}
            <Poly pts={region} s={s} cls="tone-a" fill="currentColor" opacity={0.18} width={2} />
            {copies(flag).filter(seen).map((q, i) => (
              <g key={i} className="tone-c">
                <Seg a={q[0]} b={q[1]} s={s} width={1.6} />
                <polygon points={[q[1], q[2], q[3]].map((r) => `${s.x(r.x)},${s.y(r.y)}`).join(" ")} fill="currentColor" />
                <circle cx={s.x(q[0].x)} cy={s.y(q[0].y)} r={3} fill="currentColor" />
              </g>
            ))}
            <Handle p={p} s={s} name="" onMove={setP} step={0.05} snap={0.01} />
          </>
        )}
      </Stage>
      <Readout>The shaded region contains one point of each orbit; only its boundary points are counted more than once. {say}</Readout>
    </Viz>
  );
}
