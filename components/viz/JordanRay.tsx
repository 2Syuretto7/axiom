"use client";

import { useState } from "react";
import { by, type C, c, minus, plus, polar, sample } from "./complex";
import { Handle, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const MAZE: C[] = (() => {
  const w = (t: number) => 0.18 + 0.125 * t + 0.05 * Math.sin(3 * t);
  const a = sample((t) => polar(w(t), t), 0.6, 15.5, 420);
  const b = sample((t) => polar(w(t) + 0.38, t), 15.5, 0.6, 420);
  return [...a, ...b];
})();

/** Inside or outside of a tangled simple closed curve, by counting crossings of a ray. */
export function JordanRay() {
  const [a, setA] = useState<C>(c(0.55, 0.75));
  const [g, setG] = useState(0);
  const [seen, setSeen] = useState(false);
  const cross = (q: C, d: C) => {
    const out: C[] = [];
    MAZE.forEach((u, j) => {
      const v = MAZE[(j + 1) % MAZE.length];
      const e = minus(v, u);
      const det = d.x * -e.y + d.y * e.x;
      const w = minus(u, q);
      const t = (w.x * -e.y + w.y * e.x) / det;
      const r = (d.x * w.y - d.y * w.x) / det;
      if (t > 0 && r >= 0 && r < 1) out.push(plus(q, by(d, t)));
    });
    return out;
  };
  const d = polar(1, (g * Math.PI) / 180 + 0.013);
  const hits = cross(a, d);
  const inside = hits.length % 2 === 1;
  return (
    <Viz label="in or out?">
      <Controls>
        <Stepper label="direction" value={g} min={0} max={345} step={15} onChange={setG} format={(v) => `${v}°`} />
        <button type="button" className="viz-button" onClick={() => setSeen(!seen)}>{seen ? "Hide the inside" : "Show the inside"}</button>
      </Controls>
      <Stage xmin={-3.1} xmax={3.1} ymin={-2.7} ymax={2.7} label="A long winding closed curve, a point and a ray">
        {(s) => (
          <>
            <path d={`${MAZE.map((p, j) => `${j ? "L" : "M"}${s.x(p.x).toFixed(1)} ${s.y(p.y).toFixed(1)}`).join("")}Z`} fill={seen ? "var(--success)" : "none"} fillOpacity={0.25} stroke="currentColor" strokeWidth={2} />
            <Seg a={a} b={plus(a, by(d, 9))} s={s} cls="tone-a" width={1.6} />
            {hits.map((p, j) => <circle key={j} cx={s.x(p.x)} cy={s.y(p.y)} r={4.5} fill="var(--error)" />)}
            <Handle p={a} s={s} name="a" onMove={setA} />
          </>
        )}
      </Stage>
      <Readout>
        The ray crosses the curve {hits.length} {hits.length === 1 ? "time" : "times"}: {inside ? "an odd number, so a is inside." : "an even number, so a is outside."} Turn the ray: the number changes, but only by 2 at a time.
      </Readout>
    </Viz>
  );
}
