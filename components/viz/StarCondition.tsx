"use client";

import { useState } from "react";
import { Dot, Handle, Poly, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const H = Math.sqrt(3);
const NET: Pt[] = [{ x: -2, y: -H }, { x: 0, y: -H }, { x: 2, y: -H }, { x: -3, y: 0 }, { x: -1, y: 0 }, { x: 1, y: 0 }, { x: 3, y: 0 }, { x: -2, y: H }, { x: 0, y: H }, { x: 2, y: H }];
const TRI = [[0, 3, 4], [0, 1, 4], [1, 4, 5], [1, 2, 5], [2, 5, 6], [3, 4, 7], [4, 7, 8], [4, 5, 8], [5, 8, 9], [5, 6, 9]];
/** Barycentric weights of p at the ten corners of the net. */
function weights(p: Pt) {
  const w = NET.map(() => 0);
  const parts = TRI.map((t) => {
    const [a, b, c] = t.map((i) => NET[i]);
    const D = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
    const v = ((p.x - a.x) * (c.y - a.y) - (c.x - a.x) * (p.y - a.y)) / D;
    const u = ((b.x - a.x) * (p.y - a.y) - (p.x - a.x) * (b.y - a.y)) / D;
    return [1 - u - v, v, u];
  });
  const best = parts.reduce((k, q, i) => (Math.min(...q) > Math.min(...parts[k]) ? i : k), 0);
  TRI[best].forEach((i, k) => { w[i] = Math.max(0, parts[best][k]); });
  return w;
}
const clampNet = (p: Pt): Pt => { const y = Math.max(-H, Math.min(H, p.y)); const m = 3 - Math.abs(y) / H; return { x: Math.max(-m, Math.min(m, p.x)), y }; };
/** A curve in a net of triangles and its simplicial approximation. */
export function StarCondition() {
  const [c, setC] = useState<Pt[]>([{ x: -2.6, y: -0.4 }, { x: 0.4, y: 1.7 }, { x: -0.6, y: -1.7 }, { x: 2.4, y: 0.7 }]);
  const [m, setM] = useState(1);
  const [x, setX] = useState(12);
  const f = (t: number): Pt => { const u = 1 - t; const b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return { x: b.reduce((a, q, i) => a + q * c[i].x, 0), y: b.reduce((a, q, i) => a + q * c[i].y, 0) }; };
  const n = 2 ** m;
  const image = Array.from({ length: n + 1 }, (_, i) => {
    const [a, b] = [Math.max(0, i - 1) / n, Math.min(n, i + 1) / n];
    const pts = Array.from({ length: 25 }, (_, k) => weights(f(a + ((b - a) * (k + 0.02)) / 24.04)));
    const low = NET.map((_, w) => Math.min(...pts.map((q) => q[w])));
    const w = low.indexOf(Math.max(...low));
    return low[w] > 1e-6 ? w : -1;
  });
  const all = image.every((w) => w >= 0);
  const t = x / 40;
  const i = Math.min(n - 1, Math.floor(t * n));
  const r = t * n - i;
  const sx = image[i] >= 0 && image[i + 1] >= 0 ? { x: (1 - r) * NET[image[i]].x + r * NET[image[i + 1]].x, y: (1 - r) * NET[image[i]].y + r * NET[image[i + 1]].y } : null;
  const wt = weights(f(t));
  const carrier = NET.filter((_, k) => wt[k] > 1e-3);
  const lane = (u: number): Pt => ({ x: -3 + 6 * u, y: -2.75 });
  return (
    <Viz label="when is a subdivision fine enough">
      <Controls>
        <Stepper label="subdivisions" value={m} min={0} max={6} onChange={setM} />
        <Stepper label="x" value={x} min={0} max={40} onChange={setX} format={(v) => (v / 40).toFixed(3)} />
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={-3.1} ymax={2.1} width={620} label="A net of triangles, a curve in it, and the walk that approximates the curve">
        {(s) => (
          <>
            {TRI.map((q, k) => <Poly key={k} pts={q.map((v) => NET[v])} s={s} width={1} />)}
            {carrier.length > 1 && <Poly pts={carrier} s={s} fill="currentColor" opacity={0.13} width={0} />}
            {image.slice(1).map((w, k) => (w >= 0 && image[k] >= 0 && w !== image[k] ? <Seg key={k} a={NET[image[k]]} b={NET[w]} s={s} cls="tone-a" width={4.5} /> : null))}
            <Trace pts={Array.from({ length: 81 }, (_, k) => f(k / 80))} s={s} cls="tone-c" width={2.4} />
            {NET.map((p, k) => <circle key={k} cx={s.x(p.x)} cy={s.y(p.y)} r={image.includes(k) ? 6 : 3} className={image.includes(k) ? "tone-a" : ""} fill="currentColor" />)}
            {c.map((p, k) => <Handle key={k} p={p} s={s} name={`p${k}`} onMove={(q) => setC(c.map((o, j) => (j === k ? clampNet(q) : o)))} constrain={clampNet} r={6} />)}
            <Dot p={f(t)} s={s} name="f(x)" />
            {sx && <Dot p={sx} s={s} name="s(x)" offset={{ x: 10, y: 18 }} />}
            <Seg a={lane(0)} b={lane(1)} s={s} width={1.5} />
            {image.map((w, k) => <circle key={k} cx={s.x(lane(k / n).x)} cy={s.y(-2.75)} r={n > 32 ? 3 : 4.5} className={w >= 0 ? "tone-a" : "tone-c"} fill="currentColor" />)}
            <Seg a={{ x: lane(t).x, y: -2.6 }} b={{ x: lane(t).x, y: -2.9 }} s={s} width={2.5} />
          </>
        )}
      </Stage>
      <Readout>{`${n} ${n === 1 ? "edge" : "edges"} on the segment. ${all ? "Each open star goes into one star of the net, so the table of s is complete. The walk s lies with f(x) in one triangle or edge at each moment." : `${image.filter((w) => w < 0).length} of the ${n + 1} corners (red) have a star whose image is in no single star of the net. Subdivide again.`}`}</Readout>
    </Viz>
  );
}
