"use client";

import { useState } from "react";
import { Dot, Handle, Poly, type Pt, sampled, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

/** A compact set in an open set has a moat of constant width; an unbounded closed set may have none. */
export function DistanceMoat() {
  const [kind, setKind] = useState("compact");
  const [c, setC] = useState<Pt>({ x: -0.5, y: 0.2 });
  const [w, setW] = useState(4);
  const eps = w / 20;
  const compact = kind === "compact";
  const U = { x: 0, y: 0, r: 2.4 };
  const box = [-0.8, 0.8].flatMap((a) => [-0.5, 0.5].map((b) => ({ x: c.x + a, y: c.y + b })));
  const gap = U.r - Math.max(...box.map((p) => Math.hypot(p.x, p.y)));
  const constrain = (p: Pt): Pt => { const m = 1.35; const h = Math.hypot(p.x, p.y); return h <= m ? p : { x: (p.x * m) / h, y: (p.y * m) / h }; };
  const wall = sampled((x) => 1.6 / (1 + x), 0, 7.4, 160);
  const where = 1.6 / eps - 1;
  return (
    <Viz label="a moat round a closed set">
      <Controls>
        <Choice label="set A" options={[{ value: "compact", label: "a compact rectangle" }, { value: "ray", label: "a closed ray" }]} value={kind} onChange={setKind} />
        <Stepper label="width of the moat" value={w} min={1} max={16} onChange={setW} format={(v) => (v / 20).toFixed(2)} />
      </Controls>
      {compact ? (
        <Stage key="c" xmin={-3} xmax={3} ymin={-2.6} ymax={2.6} width={480} label="A rectangle in an open disc, with a moat">
          {(s) => (
            <>
              <circle className="tone-a" cx={s.x(0)} cy={s.y(0)} r={U.r * s.k} fill="currentColor" fillOpacity={0.1} stroke="currentColor" strokeDasharray="5 4" />
              <rect x={s.x(c.x - 0.8 - eps)} y={s.y(c.y + 0.5 + eps)} width={(1.6 + 2 * eps) * s.k} height={(1 + 2 * eps) * s.k} rx={eps * s.k} fill={eps < gap ? "var(--success)" : "var(--error)"} fillOpacity={0.28} />
              <Poly pts={[box[0], box[1], box[3], box[2]]} s={s} cls="tone-c" fill="currentColor" opacity={0.4} width={2} />
              <Handle p={c} s={s} name="A" onMove={(p) => setC(constrain(p))} constrain={constrain} />
            </>
          )}
        </Stage>
      ) : (
        <Stage key="r" xmin={-0.3} xmax={7.4} ymin={-2} ymax={2} width={620} label="A ray in an open set that becomes narrower and narrower">
          {(s) => (
            <>
              <Poly pts={[...wall, ...wall.map((p) => ({ x: p.x, y: -p.y })).reverse()]} s={s} cls="tone-a" fill="currentColor" opacity={0.12} width={1.2} />
              <rect x={s.x(0)} y={s.y(eps)} width={7.4 * s.k} height={2 * eps * s.k} fill="var(--error)" fillOpacity={0.22} />
              <Seg a={{ x: 0, y: 0 }} b={{ x: 7.4, y: 0 }} s={s} cls="tone-c" width={4} />
              {where < 7.4 && where > 0 && <Dot p={{ x: where, y: eps }} s={s} />}
            </>
          )}
        </Stage>
      )}
      <Readout>{compact
        ? `The distance from A to the outside of U is ${gap.toFixed(2)}, and it is positive wherever you put A inside U. A moat of width ${eps.toFixed(2)} ${eps < gap ? "stays in U." : "is too wide."}`
        : `At the point x the open set reaches only up to 1.6/(1 + x). The moat of width ${eps.toFixed(2)} leaves it at x = ${where.toFixed(1)}${where > 7.4 ? ", outside the picture" : ""}. No constant width works, because A is not compact.`}</Readout>
    </Viz>
  );
}
