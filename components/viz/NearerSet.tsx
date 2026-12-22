"use client";

import { useMemo, useState } from "react";
import { Handle, type Pt, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

/** Two disjoint closed sets in the plane are separated by asking which is nearer. */
export function NearerSet() {
  const [shape, setShape] = useState("blobs");
  const [c, setC] = useState<Pt>({ x: 0.9, y: 0.3 });
  const blobs = shape === "blobs";
  const A = useMemo<Pt[]>(() => (blobs ? [{ x: -1.6, y: 0.8 }, { x: -1.4, y: -0.8 }, { x: -2.2, y: 0 }] : Array.from({ length: 80 }, (_, i) => ({ x: -3 + i * 0.076, y: -1 }))), [blobs]);
  const B = useMemo<Pt[]>(() => (blobs ? [c, { x: c.x + 0.9, y: c.y - 1 }, { x: c.x + 0.7, y: c.y + 0.8 }] : Array.from({ length: 80 }, (_, i) => ({ x: -3 + i * 0.076, y: -1 + 2.4 / (1 + Math.exp(0.9 * (i * 0.076 - 1.5))) + 0.02 }))), [blobs, c]);
  const R = blobs ? 0.3 : 0;
  const cells = useMemo(() => {
    const d = (S: Pt[], x: number, y: number) => Math.max(0, Math.min(...S.map((p) => Math.hypot(p.x - x, p.y - y))) - R);
    const n = 0.1;
    return Array.from({ length: 60 * 36 }, (_, i) => {
      const x = -3 + ((i % 60) + 0.5) * n;
      const y = -1.8 + (Math.floor(i / 60) + 0.5) * n;
      const [a, b] = [d(A, x, y), d(B, x, y)];
      return { x, y, f: a / (a + b || 1) };
    });
  }, [A, B, R]);
  const gap = blobs ? Math.min(...A.flatMap((a) => B.map((b) => Math.hypot(a.x - b.x, a.y - b.y)))) - 2 * R : 0;
  const clamp = (p: Pt): Pt => ({ x: Math.max(-0.75, Math.min(2, p.x)), y: Math.max(-0.7, Math.min(0.9, p.y)) });
  return (
    <Viz label="which set is nearer?">
      <Controls>
        <Choice label="closed sets" options={[{ value: "blobs", label: "two groups of discs" }, { value: "asym", label: "a line and a curve that approaches it" }]} value={shape} onChange={setShape} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-1.8} ymax={1.8} width={600} label="Points coloured by the nearer of two closed sets">
        {(s) => (
          <>
            {cells.map((q, i) => <rect key={i} className={q.f < 0.5 ? "tone-a" : "tone-c"} x={s.x(q.x - 0.05)} y={s.y(q.y + 0.05)} width={0.1 * s.k + 0.5} height={0.1 * s.k + 0.5} fill="currentColor" fillOpacity={0.05 + 0.5 * Math.abs(q.f - 0.5)} />)}
            {blobs ? A.map((p, i) => <circle key={i} className="tone-a" cx={s.x(p.x)} cy={s.y(p.y)} r={R * s.k} fill="currentColor" />) : <Trace pts={A} s={s} cls="tone-a" width={4} />}
            {blobs ? B.map((p, i) => <circle key={i} className="tone-c" cx={s.x(p.x)} cy={s.y(p.y)} r={R * s.k} fill="currentColor" />) : <Trace pts={B} s={s} cls="tone-c" width={4} />}
            {blobs && <Handle p={c} s={s} name="B" onMove={(p) => setC(clamp(p))} constrain={clamp} />}
          </>
        )}
      </Stage>
      <Readout>{blobs
        ? `Distance of the sets: ${gap.toFixed(2)}. Blue points are nearer to A, red points nearer to B. Both regions are open and they are disjoint.`
        : "The curve comes arbitrarily near to the line, so the distance of the two sets is 0. The two regions separate them all the same: each point has its own radius. The paler the colour, the nearer is the border, where both distances are equal."}</Readout>
    </Viz>
  );
}
