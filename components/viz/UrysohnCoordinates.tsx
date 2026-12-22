"use client";

import { useState } from "react";
import { Circ, Handle, type Pt, Seg, Stage } from "./geo";
import { Readout, Viz } from "./parts";

const PAIRS = [[-1.6, 0.8, 0.5, 1], [0, 0.9, 0.45, 0.9], [1.6, 0.8, 0.5, 1], [-1.5, -0.8, 0.5, 1], [0.1, -0.7, 0.5, 0.95], [1.6, -0.8, 0.5, 1], [-0.7, 0.05, 0.4, 0.8], [0.9, 0.05, 0.4, 0.8]];
/** Countably many Urysohn functions give coordinates, and the coordinates give a metric. */
export function UrysohnCoordinates() {
  const [p, setP] = useState<Pt>({ x: -1, y: 0.4 });
  const [q, setQ] = useState<Pt>({ x: 0.7, y: -0.4 });
  const f = (z: Pt) => PAIRS.map(([a, b, r, R]) => Math.max(0, Math.min(1, (R - Math.hypot(z.x - a, z.y - b)) / (R - r))));
  const [fp, fq] = [f(p), f(q)];
  const terms = fp.map((v, i) => Math.abs(v - fq[i]) / (i + 1));
  const d = Math.max(...terms);
  const k = terms.indexOf(d);
  const clamp = (z: Pt): Pt => ({ x: Math.max(-2.4, Math.min(2.4, z.x)), y: Math.max(-1.6, Math.min(1.6, z.y)) });
  return (
    <Viz label="coordinates from Urysohn functions">
      <Stage xmin={-2.7} xmax={2.7} ymin={-3.5} ymax={1.9} width={540} label="Pairs of discs in the plane and the coordinates of two points">
        {(s) => (
          <>
            {PAIRS.map(([a, b, r, R], i) => (
              <g key={i} opacity={i === k && d > 0 ? 1 : 0.4}>
                <Circ c={{ x: a, y: b }} r={R} s={s} dash="4 4" width={i === k && d > 0 ? 2.5 : 1} />
                <Circ c={{ x: a, y: b }} r={r} s={s} width={i === k && d > 0 ? 2.5 : 1} />
                <text x={s.x(a)} y={s.y(b) + 5} textAnchor="middle" fontSize={13} fill="currentColor">{i + 1}</text>
              </g>
            ))}
            {fp.map((v, i) => {
              const x = -2.25 + i * 0.62;
              return (
                <g key={i}>
                  <rect className="tone-a" x={s.x(x)} y={s.y(-3.1 + v)} width={0.2 * s.k} height={v * s.k} fill="currentColor" />
                  <rect className="tone-c" x={s.x(x + 0.22)} y={s.y(-3.1 + fq[i])} width={0.2 * s.k} height={fq[i] * s.k} fill="currentColor" />
                  <Seg a={{ x: x - 0.05, y: -3.1 }} b={{ x: x + 0.47, y: -3.1 }} s={s} width={1} />
                  <text x={s.x(x + 0.21)} y={s.y(-3.35)} textAnchor="middle" fontSize={12} fill="currentColor">f{i + 1}</text>
                </g>
              );
            })}
            <g className="tone-a"><Handle p={p} s={s} name="x" onMove={(z) => setP(clamp(z))} constrain={clamp} /></g>
            <g className="tone-c"><Handle p={q} s={s} name="y" onMove={(z) => setQ(clamp(z))} constrain={clamp} /></g>
          </>
        )}
      </Stage>
      <Readout>{`Each function f_n is 1 inside its inner circle and 0 outside its outer circle. d(x, y) = sup |f_n(x) − f_n(y)|/n = ${d.toFixed(3)}${d > 0 ? `, reached for n = ${k + 1}` : ". These eight functions do not distinguish the points; with a whole base there would be a pair of discs that does"}.`}</Readout>
    </Viz>
  );
}
