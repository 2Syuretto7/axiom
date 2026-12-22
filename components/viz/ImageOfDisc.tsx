"use client";

import { useState } from "react";
import { Dot, Handle, Label, Poly, type Pt, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const unit = (p: Pt): Pt => { const r = Math.hypot(p.x, p.y); return r <= 1 ? p : { x: p.x / r, y: p.y / r }; };
/** The map z + c z̄², one-to-one on the disc up to c = 1/2 and folded after that. */
export function ImageOfDisc() {
  const [k, setK] = useState(6);
  const [z, setZ] = useState<Pt>({ x: 0.45, y: 0.35 });
  const c = k / 20;
  const f = (p: Pt): Pt => ({ x: p.x + c * (p.x * p.x - p.y * p.y), y: p.y - 2 * c * p.x * p.y });
  const put = (p: Pt): Pt => ({ x: 3.6 + p.x, y: p.y });
  const circle = (m: Pt, r: number): Pt[] => Array.from({ length: 73 }, (_, i) => ({ x: m.x + r * Math.cos((i * Math.PI) / 36), y: m.y + r * Math.sin((i * Math.PI) / 36) }));
  const o = { x: 0, y: 0 };
  const lines = [...[0.25, 0.5, 0.75].map((r) => circle(o, r)), ...Array.from({ length: 12 }, (_, i) => Array.from({ length: 21 }, (_, j) => ({ x: (j / 20) * Math.cos((i * Math.PI) / 6), y: (j / 20) * Math.sin((i * Math.PI) / 6) })))];
  const R = Math.hypot(z.x, z.y);
  const det = 1 - 4 * c * c * R * R;
  const small = circle({ x: 0.84 * z.x, y: 0.84 * z.y }, 0.15);
  const mid = { x: 0.84 * z.x, y: 0.84 * z.y };
  const D = 1 - 4 * c * c * (mid.x * mid.x + mid.y * mid.y);
  const fold = c > 0.5 ? 1 / (2 * c) : 0;
  const near = fold > 0 && Math.abs(Math.hypot(mid.x, mid.y) - fold) < 0.14;
  return (
    <Viz label="the image of a small disc">
      <Controls><Stepper label="parameter c" value={k} min={0} max={20} onChange={setK} format={(v) => (v / 20).toFixed(2)} /></Controls>
      <Stage xmin={-1.3} xmax={5.7} ymin={-2.1} ymax={2.1} width={660} label="A disc with a small disc in it, and their images">
        {(s) => (
          <>
            {lines.map((l, i) => <g key={i} opacity={0.35}><Trace pts={l} s={s} width={1} /><Trace pts={l.map((p) => put(f(p)))} s={s} width={1} /></g>)}
            <Trace pts={circle(o, 1)} s={s} width={2.2} />
            <Trace pts={circle(o, 1).map((p) => put(f(p)))} s={s} width={2.2} />
            {fold > 0 && <><g className="tone-c"><Trace pts={circle(o, fold)} s={s} cls="tone-c" width={1.8} /><Trace pts={circle(o, fold).map((p) => put(f(p)))} s={s} cls="tone-c" width={1.8} /></g></>}
            <Poly pts={small} s={s} cls="tone-a" fill="currentColor" opacity={0.35} width={2} />
            <Poly pts={small.map((p) => put(f(p)))} s={s} cls="tone-a" fill="currentColor" opacity={0.35} width={2} />
            <Dot p={put(f(mid))} s={s} />
            <Handle p={mid} s={s} name="" onMove={(p) => setZ(unit({ x: p.x / 0.84, y: p.y / 0.84 }))} constrain={(p) => { const u = unit({ x: p.x / 0.84, y: p.y / 0.84 }); return { x: 0.84 * u.x, y: 0.84 * u.y }; }} />
            <Label p={{ x: 1.75, y: 0.15 }} s={s}>f</Label>
            <Seg a={{ x: 1.5, y: 0 }} b={{ x: 2, y: 0 }} s={s} width={1.6} />
          </>
        )}
      </Stage>
      <Readout>{c <= 0.5 ? "The map is one-to-one inside the disc. The image of the small disc is an open set round the image of its centre." : near ? "The small disc lies across the fold (red). Its image lies on one side of the red curve only and is folded over: it is not open." : `The disc is folded along the red circle, so the map is no longer one-to-one. Away from the fold small discs still go to open sets${D * det < 0 ? "" : D < 0 ? ", here turned over" : ""}. Move the small disc onto the red circle.`}</Readout>
    </Viz>
  );
}
