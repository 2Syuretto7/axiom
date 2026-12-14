"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";
import { Dot, FullLine, Handle, Poly, Seg, Stage, apart, dist, f, lerp, orient, type Pt } from "./geo";

/** A line parallel to one side of a triangle cuts the other two sides in the same ratio. */
export function Proportion() {
  const [A, setA] = useState<Pt>({ x: -0.5, y: 4 });
  const [B, setB] = useState<Pt>({ x: -4, y: -3 });
  const [C, setC] = useState<Pt>({ x: 4.5, y: -3 });
  const [t, setT] = useState(0.4);
  const D = lerp(A, B, t);
  const E = lerp(A, C, t);
  const flat = Math.abs(orient(A, B, C)) < 0.3;
  const keep = (o: Pt[]) => (p: Pt) => apart(p, o, 1);
  // Move D along AB only: project the wished-for point onto the segment.
  const onAB = (p: Pt): Pt => {
    const d = { x: B.x - A.x, y: B.y - A.y };
    const u = ((p.x - A.x) * d.x + (p.y - A.y) * d.y) / (d.x * d.x + d.y * d.y);
    const tt = Math.min(0.95, Math.max(0.05, u));
    return lerp(A, B, tt);
  };
  const r1 = dist(A, D) / dist(D, B);
  const r2 = dist(A, E) / dist(E, C);
  return (
    <Viz>
      <Stage xmin={-6} xmax={6} ymin={-4} ymax={5} width={460} label={`Triangle ABC cut by DE parallel to BC. AD over DB is ${f(r1)} and AE over EC is ${f(r2)}.`}>
        {(s) => (
          <>
            <Poly pts={[A, B, C]} s={s} fill="currentColor" opacity={0.05} />
            <FullLine a={D} b={E} s={s} cls="faint-line" width={1} dash="4 4" />
            <Seg a={D} b={E} s={s} cls="tone-a" width={2.5} />
            <Seg a={B} b={C} s={s} cls="tone-a" width={2.5} />
            <Seg a={A} b={D} s={s} cls="tone-b" width={3} />
            <Seg a={A} b={E} s={s} cls="tone-b" width={3} />
            <Dot p={E} s={s} name="E" offset={{ x: 12, y: -4 }} />
            <Handle p={A} s={s} name="A" onMove={setA} constrain={keep([B, C])} />
            <Handle p={B} s={s} name="B" onMove={setB} constrain={keep([A, C])} labelOffset={{ x: -12, y: 4 }} />
            <Handle p={C} s={s} name="C" onMove={setC} constrain={keep([A, B])} />
            <Handle
              p={D}
              s={s}
              name="D"
              onMove={(p) => setT(Math.min(0.95, Math.max(0.05, dist(A, p) / dist(A, B))))}
              constrain={onAB}
              step={0.2}
              snap={0.001}
              labelOffset={{ x: -12, y: -4 }}
            />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-b">AD</span> : DB = {f(dist(A, D))} : {f(dist(D, B))} = <span className="hot">{f(r1)}</span>
      </p>
      <p className="mono-line">
        <span className="tone-b">AE</span> : EC = {f(dist(A, E))} : {f(dist(E, C))} = <span className="hot">{f(r2)}</span>
      </p>
      <p className="mono-line">DE : BC = {f(dist(D, E))} : {f(dist(B, C))} = {f(dist(D, E) / dist(B, C))} = AD : AB</p>
      <Readout>
        {flat ? "The triangle has almost collapsed; the ratios still agree." : `Slide D along AB, or reshape the triangle. The two ratios stay equal: both are ${f(r1)}.`}
      </Readout>
    </Viz>
  );
}
