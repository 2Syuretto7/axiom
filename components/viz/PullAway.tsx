"use client";

import { useState } from "react";
import { Dot, Handle, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const ring = (f: (t: number) => Pt, n = 160): Pt[] => Array.from({ length: n + 1 }, (_, i) => f((2 * Math.PI * i) / n));
/** A horseshoe that is open on the right, and a loop round the starting point. */
const SHOE = ring((t) => {
  const w = 1.25 + 0.42 * Math.cos(t);
  const a = Math.PI + 2.35 * Math.sin(t);
  return { x: w * Math.cos(a) * 1.15, y: w * Math.sin(a) };
});
const LOOP = ring((t) => ({ x: (1.35 + 0.2 * Math.cos(3 * t)) * Math.cos(t), y: (1.2 + 0.2 * Math.cos(3 * t)) * Math.sin(t) }));
const turns = (P: Pt[], q: Pt) => Math.round(P.slice(1).reduce((s, b, i) => {
  const a = P[i];
  return s + Math.atan2((a.x - q.x) * (b.y - q.y) - (a.y - q.y) * (b.x - q.x), (a.x - q.x) * (b.x - q.x) + (a.y - q.y) * (b.y - q.y));
}, 0) / (2 * Math.PI));
const side = (a: Pt, b: Pt, c: Pt) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
const crosses = (P: Pt[], u: Pt, v: Pt) => P.slice(1).some((b, i) => side(P[i], b, u) * side(P[i], b, v) < 0 && side(u, v, P[i]) * side(u, v, b) < 0);
const inBox = (p: Pt): Pt => ({ x: Math.min(3.6, Math.max(-2.2, p.x)), y: Math.min(1.9, Math.max(-1.9, p.y)) });
/** Walk with the point away from the curve; then the curve can be shrunk. */
export function PullAway() {
  const [kind, setKind] = useState("shoe");
  const [way, setWay] = useState<Pt[]>([{ x: 0, y: 0 }]);
  const [hits, setHits] = useState(0);
  const [k, setK] = useState(0);
  const P = kind === "shoe" ? SHOE : LOOP;
  const here = way[way.length - 1];
  const far = Math.hypot(here.x, here.y) > 2.15;
  const free = hits === 0;
  const reset = (v: string) => { setKind(v); setWay([{ x: 0, y: 0 }]); setHits(0); setK(0); };
  const go = (p: Pt) => { const q = inBox(p); if (crosses(P, here, q)) setHits(hits + 1); setWay([...way.slice(-300), q]); setK(0); };
  const t = far && free ? k / 10 : 0;
  return (
    <Viz label="walking away from a curve">
      <Controls>
        <Choice label="curve" options={[{ value: "shoe", label: "horseshoe" }, { value: "loop", label: "loop round 0" }]} value={kind} onChange={reset} />
        <Stepper label="shrink the curve" value={k} min={0} max={10} onChange={setK} format={(v) => `${10 * v} %`} />
        <button type="button" className="viz-button" onClick={() => reset(kind)}>Back to 0</button>
      </Controls>
      <Stage xmin={-2.4} xmax={3.8} ymin={-2.1} ymax={2.1} width={560} label="A closed curve and a point that can be moved">
        {(s) => (
          <>
            <Trace pts={P} s={s} width={1.2} />
            <Trace pts={P.map((p) => ({ x: (1 - t) * p.x, y: (1 - t) * p.y }))} s={s} cls="tone-a" width={3} />
            {way.length > 1 && <Trace pts={way} s={s} cls="tone-c" width={2} />}
            <Dot p={{ x: 0, y: 0 }} s={s} name="0" offset={{ x: -16, y: 14 }} />
            <g className="tone-c"><Handle p={here} s={s} name="α(t)" onMove={go} constrain={inBox} /></g>
          </>
        )}
      </Stage>
      <Readout>{`The curve goes ${turns(P, here)} times round your point. ${!free ? "You have crossed the curve. At this moment the homotopy g(x) − α(t) takes the value 0, and it is not allowed." : far ? "You are outside a ball that contains the curve. Shrink the curve to 0: it never meets your point." : "Drag the point far away without crossing the curve."}`.replace(/-(\d)/g, "−$1")}</Readout>
    </Viz>
  );
}
