"use client";

import { useState } from "react";
import { by, type C, c, Curve, minus, plus, sample } from "./complex";
import { Dot, Handle, Stage } from "./geo";
import { Readout, Viz } from "./parts";
import { fmt } from "./plot";

const hDist = (a: C, b: C) => Math.acosh(1 + ((a.x - b.x) ** 2 + (a.y - b.y) ** 2) / (2 * a.y * b.y));
/** Lines of the upper half-plane: a line through two points, a third point, its perpendicular and its asymptotic lines. */
export function HLines() {
  const [a, setA] = useState<C>(c(-1.2, 1.1));
  const [b, setB] = useState<C>(c(0.4, 1.5));
  const [p, setP] = useState<C>(c(1.6, 2.3));
  const ends = (u: C, v: C): [number, number] => {
    if (Math.abs(u.x - v.x) < 1e-3) return [u.x, Infinity];
    const m = (u.x * u.x + u.y * u.y - v.x * v.x - v.y * v.y) / (2 * (u.x - v.x));
    const r = Math.hypot(u.x - m, u.y);
    return [m - r, m + r];
  };
  const curveOf = ([e, f]: [number, number]): C[] => {
    if (!Number.isFinite(f)) return [c(e, 0), c(e, 30)];
    if (!Number.isFinite(e)) return [c(f, 0), c(f, 30)];
    const m = (e + f) / 2;
    const r = Math.abs(f - e) / 2;
    return sample((t) => c(m + r * Math.cos(t), r * Math.sin(t)), 0, Math.PI, 240);
  };
  // the line from an ideal end e through p
  const fromEnd = (e: number): [number, number] => {
    if (!Number.isFinite(e) || Math.abs(p.x - e) < 1e-3) return [p.x, Infinity];
    const m = (p.x * p.x + p.y * p.y - e * e) / (2 * (p.x - e));
    return [e, 2 * m - e];
  };
  const [e, f] = ends(a, b);
  const m = (e + f) / 2;
  const R = (f - e) / 2;
  const mirror = Number.isFinite(f) ? plus(c(m), by(minus(p, c(m)), (R * R) / ((p.x - m) ** 2 + p.y ** 2))) : c(2 * e - p.x, p.y);
  const D = hDist(p, mirror) / 2;
  const Pi = 2 * Math.atan(Math.exp(-D));
  const keep = (z: C) => c(z.x, Math.max(0.12, z.y));
  return (
    <Viz label="lines of the hyperbolic plane">
      <Stage xmin={-4} xmax={4} ymin={-0.5} ymax={4.5} width={560} label="Half circles perpendicular to the horizon" grid={false}>
        {(s) => (
          <>
            <Curve pts={[c(-4, 0), c(4, 0)]} s={s} width={2.5} />
            {[-1.6, -0.9, -0.3, 0.3, 0.9, 1.6].map((t, j) => { const th = Math.PI / 2 + t * 0.9; const q = c(p.x + 0.01 * Math.cos(th), p.y + 0.01 * Math.sin(th)); return <Curve key={j} pts={curveOf(ends(p, q))} s={s} width={0.8} opacity={0.35} />; })}
            <Curve pts={curveOf([e, f])} s={s} cls="tone-a" width={3.5} />
            <Curve pts={curveOf(fromEnd(e))} s={s} cls="tone-c" width={2} dash="7 4" />
            <Curve pts={curveOf(fromEnd(f))} s={s} cls="tone-c" width={2} dash="7 4" />
            <Curve pts={curveOf(ends(p, mirror))} s={s} cls="tone-b" width={2} />
            <Dot p={mirror} s={s} name="p′" />
            <Handle p={a} s={s} name="a" onMove={(z) => setA(keep(z))} />
            <Handle p={b} s={s} name="b" onMove={(z) => setB(keep(z))} />
            <Handle p={p} s={s} name="p" onMove={(z) => setP(keep(z))} />
          </>
        )}
      </Stage>
      <Readout>
        Blue: the h-line L through a and b, H(a, b) = {fmt(hDist(a, b), 3)}. Green: the perpendicular from p; p′ is the mirror image of p in L. The distance from p to L is D = {fmt(D, 3)}, so the angle of parallelism is {fmt((Pi * 180) / Math.PI, 1)}°. Red: the two lines through p that are asymptotic to L. The grey lines are some other lines through p; those outside the red pair never meet L.
      </Readout>
    </Viz>
  );
}
