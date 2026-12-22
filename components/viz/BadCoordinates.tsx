"use client";

import { useState } from "react";
import { Handle, Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Common points of the projections need not belong to a common point of the sets. */
export function BadCoordinates() {
  const [big, setBig] = useState(false);
  const [p, setP] = useState<Pt>({ x: 0.8, y: -0.6 });
  const [e, setE] = useState(5);
  const F = 1.2;
  const extra = e / 10;
  const at = (t: number): Pt => ({ x: t, y: t });
  const target = at(0.5);
  const lim = (v: number) => (big ? 0.5 : Math.max(-F, Math.min(F, v)));
  const q = { x: lim(p.x), y: lim(p.y) };
  const ell = (a: number) => { const f = F * Math.SQRT2; const A = f + a; const B = Math.sqrt(A * A - f * f); return Array.from({ length: 97 }, (_, i) => { const t = (i * Math.PI) / 48; const [u, v] = [A * Math.cos(t), B * Math.sin(t)]; return { x: (u - v) / Math.SQRT2, y: (u + v) / Math.SQRT2 }; }); };
  const dist = Math.hypot(q.x - F, q.y - F) + Math.hypot(q.x + F, q.y + F) - 2 * F * Math.SQRT2;
  const good = dist < 0.004;
  const clamp = (z: Pt): Pt => ({ x: lim(z.x), y: lim(z.y) });
  return (
    <Viz label="choosing coordinates one at a time">
      <Controls>
        <button type="button" className="choice-option" aria-pressed={big} onClick={() => setBig(!big)}>make the family larger</button>
        <Stepper label="size of the sets drawn" value={e} min={1} max={10} onChange={setE} />
      </Controls>
      <Stage xmin={-2.4} xmax={2.4} ymin={-2.4} ymax={2.4} width={460} label="Ellipses with two foci and a chosen point">
        {(s) => (
          <>
            {[1, 0.55, 0.25, 0.08].map((k) => <Poly key={k} pts={ell(k * extra)} s={s} cls="tone-a" fill="currentColor" opacity={0.07} width={1.2} />)}
            {big && [1, 0.6, 0.3].map((k) => <circle key={k} className="tone-c" cx={s.x(target.x)} cy={s.y(target.y)} r={k * extra * s.k} fill="currentColor" fillOpacity={0.12} stroke="currentColor" />)}
            <Seg a={at(-F)} b={at(F)} s={s} cls="tone-a" width={4} />
            <Seg a={{ x: big ? 0.5 : -F, y: -2.3 }} b={{ x: big ? 0.52 : F, y: -2.3 }} s={s} cls="tone-c" width={7} />
            <Seg a={{ x: -2.3, y: big ? 0.5 : -F }} b={{ x: -2.3, y: big ? 0.52 : F }} s={s} cls="tone-c" width={7} />
            <Seg a={q} b={{ x: q.x, y: -2.3 }} s={s} width={1} dash="3 3" />
            <Seg a={q} b={{ x: -2.3, y: q.y }} s={s} width={1} dash="3 3" />
            <Handle p={q} s={s} name="p" onMove={(z) => setP(clamp(z))} constrain={clamp} />
          </>
        )}
      </Stage>
      <Readout>{big
        ? "Now the family also contains the closed discs round one point of the segment. The projections have only one common point each (red marks on the edges). There is no freedom left, and the choice is right by force."
        : `The common projections are the red intervals, and you may choose each coordinate freely in them. The chosen point ${good ? "happens to lie on the segment, so in all ellipses." : "is not on the segment: a thin ellipse of the family does not contain it."}`}</Readout>
    </Viz>
  );
}
