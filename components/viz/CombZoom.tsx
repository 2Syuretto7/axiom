"use client";

import { useState } from "react";
import { Circ, Handle, type Pt, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type Seg2 = [Pt, Pt];
const P = (x: number, y: number): Pt => ({ x, y });
const TEETH = Array.from({ length: 60 }, (_, i) => 1 / (i + 1));
const COMBS: Record<string, { label: string; segs: Seg2[]; good: (p: Pt) => boolean }> = {
  comb: { label: "comb", segs: [[P(0, 0), P(1, 0)], [P(0, 0), P(0, 1)], ...TEETH.map((x): Seg2 => [P(x, 0), P(x, 1)])], good: (p) => p.x > 0.02 || p.y < 0.02 },
  broom: { label: "broom", segs: [[P(0, 0), P(1, 0)], ...TEETH.map((h): Seg2 => [P(0, 0), P(1, h)])], good: (p) => p.x < 0.02 || p.y > 0.02 },
  cross: { label: "two crossing lines", segs: [[P(0, 0), P(1, 1)], [P(0, 1), P(1, 0)]], good: () => true },
};
/** The part of a segment inside a disc, as an interval of parameters. */
function clip([a, b]: Seg2, c: Pt, r: number): [number, number] | null {
  const d = P(b.x - a.x, b.y - a.y);
  const m = P(a.x - c.x, a.y - c.y);
  const A = d.x * d.x + d.y * d.y;
  const B = m.x * d.x + m.y * d.y;
  const D = B * B - A * (m.x * m.x + m.y * m.y - r * r);
  if (D <= 0) return null;
  const q = Math.sqrt(D);
  const lo = Math.max(0, (-B - q) / A);
  const hi = Math.min(1, (-B + q) / A);
  return lo < hi ? [lo, hi] : null;
}
const along = ([a, b]: Seg2, t: number): Pt => P(a.x + t * (b.x - a.x), a.y + t * (b.y - a.y));
function cross(u: Seg2, v: Seg2): [number, number] | null {
  const [a, b] = u;
  const [c, d] = v;
  const D = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
  if (Math.abs(D) < 1e-12) return null;
  const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / D;
  const w = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / D;
  return t > -1e-9 && t < 1 + 1e-9 && w > -1e-9 && w < 1 + 1e-9 ? [t, w] : null;
}
/** Inside a small disc a connected space can fall into many pieces. */
export function CombZoom() {
  const [name, setName] = useState("comb");
  const [raw, setRaw] = useState<Pt>(P(0, 0.7));
  const [r10, setR] = useState(30);
  const sp = COMBS[name];
  const r = r10 / 100;
  const snap = (p: Pt): Pt => {
    let best = P(0, 0);
    let dist = 9;
    for (const g of sp.segs) {
      const [a, b] = g;
      const l = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
      const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l));
      const q = along(g, t);
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < dist - 1e-6) { dist = d; best = q; }
    }
    return best;
  };
  const p = snap(raw);
  const cl = sp.segs.map((g) => clip(g, p, r));
  const inComp = new Set<number>();
  sp.segs.forEach((g, i) => {
    const c = cl[i];
    if (!c) return;
    const [a, b] = g;
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    const t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (l * l);
    const q = along(g, Math.max(0, Math.min(1, t)));
    if (Math.hypot(q.x - p.x, q.y - p.y) < 1e-6) inComp.add(i);
  });
  for (let more = true; more; ) {
    more = false;
    sp.segs.forEach((g, i) => {
      const c = cl[i];
      if (!c || inComp.has(i)) return;
      for (const j of inComp) {
        const d = cl[j];
        const m = cross(g, sp.segs[j]);
        if (d && m && m[0] >= c[0] - 1e-9 && m[0] <= c[1] + 1e-9 && m[1] >= d[0] - 1e-9 && m[1] <= d[1] + 1e-9) { inComp.add(i); more = true; return; }
      }
    });
  }
  const others = cl.filter((c, i) => c && !inComp.has(i)).length;
  const good = sp.good(p);
  return (
    <Viz label="components inside a small disc">
      <Controls>
        <Choice label="space" options={Object.keys(COMBS).map((v) => ({ value: v, label: COMBS[v].label }))} value={name} onChange={(v) => { setName(v); setRaw(v === "broom" ? P(0.7, 0) : v === "comb" ? P(0, 0.7) : P(0.5, 0.5)); }} />
        <Stepper label="radius" value={r10} min={5} max={60} step={5} onChange={setR} format={(v) => (v / 100).toFixed(2)} />
      </Controls>
      <Stage xmin={-0.35} xmax={1.35} ymin={-0.25} ymax={1.25} width={480} label="A space, a point and a disc round it">
        {(s) => (
          <>
            {sp.segs.map((g, i) => <Seg key={i} a={g[0]} b={g[1]} s={s} width={0.7} />)}
            <Circ c={p} r={r} s={s} cls="tone-c" dash="4 4" width={1.5} />
            {sp.segs.map((g, i) => { const c = cl[i]; return c && inComp.has(i) ? <Seg key={`c${i}`} a={along(g, c[0])} b={along(g, c[1])} s={s} cls="tone-a" width={3} /> : null; })}
            <Handle p={p} s={s} name="p" onMove={setRaw} constrain={snap} />
          </>
        )}
      </Stage>
      <Readout>{good
        ? `The blue component of the point contains everything of the space that is near enough to it. ${others > 0 ? "Other pieces lie in the disc, but not arbitrarily near to the point." : "The disc contains no other pieces."} The space is locally connected at this point.`
        : r >= (name === "comb" ? p.y : p.x) + 0.001 && inComp.size > 5
          ? "The disc is so large that it contains the place where all pieces are joined. Make it smaller."
          : `Inside the disc there are infinitely many other pieces (${others} of them are drawn), arbitrarily near to the point. The blue component is not a neighbourhood of the point: the space is not locally connected here.`}</Readout>
    </Viz>
  );
}
