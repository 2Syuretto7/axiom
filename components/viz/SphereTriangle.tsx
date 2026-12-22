"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, sample } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

type V = [number, number, number];
const dotV = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossV = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const n = Math.sqrt(dotV(a, a)) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
/** A triangle of great circles on a sphere seen from outside. */
export function SphereTriangle() {
  const [p, setP] = useState<C[]>([c(-0.55, -0.35), c(0.6, -0.3), c(0.05, 0.7)]);
  const [full, setFull] = useState(true);
  const up = (z: C): V => [z.x, z.y, Math.sqrt(Math.max(0, 1 - z.x * z.x - z.y * z.y))];
  const v = p.map(up);
  const ang = v.map((a, j) => { const b = v[(j + 1) % 3]; const d = v[(j + 2) % 3]; const m = unit(crossV(a, b)); const n = unit(crossV(a, d)); return Math.acos(Math.max(-1, Math.min(1, dotV(m, n)))); });
  const E = ang[0] + ang[1] + ang[2] - Math.PI;
  // area, computed on its own by small flat triangles
  let area = 0;
  const N = 24;
  const at = (i: number, j: number): V => unit([0, 1, 2].map((k) => (v[0][k] * (N - i - j) + v[1][k] * i + v[2][k] * j) / N) as V);
  const tri = (a: V, b: V, d: V) => { const e = crossV([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]]); return Math.sqrt(dotV(e, e)) / 2; };
  for (let i = 0; i < N; i++) for (let j = 0; j + i < N; j++) { area += tri(at(i, j), at(i + 1, j), at(i, j + 1)); if (i + j < N - 1) area += tri(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); }
  const great = (a: V, b: V, front: boolean) => { const n = unit(crossV(a, b)); const u = a; const w = crossV(n, a); return sample((t) => { const q = [0, 1, 2].map((k) => u[k] * Math.cos(t) + w[k] * Math.sin(t)); return q[2] >= -1e-9 === front ? c(q[0], q[1]) : c(NaN, NaN); }, 0, 2 * Math.PI, 240); };
  const side = (a: V, b: V) => sample((t) => { const q = unit([0, 1, 2].map((k) => a[k] * (1 - t) + b[k] * t) as V); return c(q[0], q[1]); }, 0, 1, 40);
  const cls = ["tone-a", "tone-b", "tone-c"];
  const deg = (x: number) => `${fmt((x * 180) / Math.PI, 1)}°`;
  return (
    <Viz label="a triangle on the sphere">
      <Controls><button type="button" className="viz-button" onClick={() => setFull(!full)}>{full ? "Hide the full circles" : "Show the full circles"}</button></Controls>
      <Stage xmin={-1.2} xmax={1.2} ymin={-1.1} ymax={1.1} width={430} label="A sphere with three great circles" grid={false}>
        {(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} width={1.5} />
            {full ? [0, 1, 2].map((j) => <g key={j}><Curve pts={great(v[j], v[(j + 1) % 3], true)} s={s} cls={cls[j]} width={1.2} /><Curve pts={great(v[j], v[(j + 1) % 3], false)} s={s} cls={cls[j]} width={1} dash="3 5" opacity={0.6} /></g>) : null}
            <Curve pts={[...side(v[0], v[1]), ...side(v[1], v[2]), ...side(v[2], v[0])]} s={s} closed cls="tone-a" fill="currentColor" width={3} />
            {p.map((z, j) => <Handle key={j} p={z} s={s} name={["A", "B", "C"][j]} onMove={(w) => setP(p.map((q, k) => (k === j ? (abs(w) > 0.98 ? by(w, 0.98 / abs(w)) : w) : q)))} />)}
          </>
        )}
      </Stage>
      <Readout>
        Angles {deg(ang[0])}, {deg(ang[1])}, {deg(ang[2])}, sum {deg(E + Math.PI)}. The excess is {fmt(E, 4)} radians. The area, added up from small pieces, is {fmt(area, 4)} (radius 1). Together with the opposite triangle the three great circles make eight triangles.
      </Readout>
    </Viz>
  );
}
