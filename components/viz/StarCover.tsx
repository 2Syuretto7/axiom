"use client";

import { useState } from "react";
import { Circ, Handle, type Pt, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** Stars in a cover of the plane by discs, compared with a larger disc. */
export function StarCover() {
  const [p, setP] = useState<Pt>({ x: 0.2, y: 0.15 });
  const [r10, setR] = useState(6);
  const [kind, setKind] = useState("point");
  const r = r10 / 10;
  const step = r;
  const R = 1.5;
  const n = Math.ceil(2.6 / step);
  const cs = Array.from({ length: (2 * n + 1) ** 2 }, (_, i) => ({ x: ((i % (2 * n + 1)) - n) * step, y: (Math.floor(i / (2 * n + 1)) - n) * step }));
  const d = (c: Pt) => Math.hypot(c.x - p.x, c.y - p.y);
  const near = cs.reduce((a, c) => (d(c) < d(a) ? c : a));
  const star = cs.filter((c) => (kind === "point" ? d(c) < r : Math.hypot(c.x - near.x, c.y - near.y) < 2 * r - 1e-9));
  const o = kind === "point" ? p : near;
  const reach = Math.max(...star.map((c) => Math.hypot(c.x - o.x, c.y - o.y) + r));
  const clamp = (z: Pt): Pt => ({ x: Math.max(-1, Math.min(1, z.x)), y: Math.max(-0.7, Math.min(0.7, z.y)) });
  return (
    <Viz label="stars in a cover">
      <Controls>
        <Choice label="star of" options={[{ value: "point", label: "the point" }, { value: "disc", label: "a disc of the cover" }]} value={kind} onChange={setKind} />
        <Stepper label="radius of the discs" value={r10} min={2} max={10} onChange={setR} format={(v) => (v / 10).toFixed(1)} />
      </Controls>
      <Stage xmin={-2.8} xmax={2.8} ymin={-2.3} ymax={2.3} width={560} label="Discs that cover the plane and a star">
        {(s) => (
          <>
            {cs.map((c, i) => <Circ key={i} c={c} r={r} s={s} width={0.4} />)}
            {star.map((c, i) => <circle key={i} className="tone-a" cx={s.x(c.x)} cy={s.y(c.y)} r={r * s.k} fill="currentColor" fillOpacity={0.12} stroke="currentColor" />)}
            {kind === "disc" && <circle className="tone-c" cx={s.x(near.x)} cy={s.y(near.y)} r={r * s.k} fill="currentColor" fillOpacity={0.3} />}
            <Circ c={o} r={R} s={s} cls="tone-c" dash="7 4" width={2.5} />
            <Handle p={p} s={s} name="x" onMove={(z) => setP(clamp(z))} constrain={clamp} />
          </>
        )}
      </Stage>
      <Readout>{`The star consists of ${star.length} discs of radius ${r.toFixed(1)} and reaches ${reach.toFixed(2)} from its centre; the triangle inequality allows at most ${kind === "point" ? "2" : "3"}r = ${((kind === "point" ? 2 : 3) * r).toFixed(1)}. It ${reach <= R + 1e-9 ? "fits into" : "does not fit into"} the large red disc of radius ${R}.${kind === "disc" ? " For r ≤ 0.5 every star of a disc fits: a star refinement." : " For r ≤ 0.7 every star of a point fits: a barycentric refinement."}`}</Readout>
    </Viz>
  );
}
