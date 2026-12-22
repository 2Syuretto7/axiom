"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { gcd, lcm, low } from "./groups";
import { tap, tint } from "./gparts";

/** Artin 2.11.3: the powers of one element of Zₘ × Zₙ, on a grid that wraps round. */
export function ProductWalk() {
  const [m, setM] = useState(4);
  const [n, setN] = useState(6);
  const [x, setX] = useState<[number, number]>([1, 1]);
  const [a, b] = [x[0] % m, x[1] % n];
  const [oa, ob] = [m / gcd(a, m), n / gcd(b, n)];
  const order = lcm(oa, ob);
  const visit = new Map(Array.from({ length: order }, (_, k) => [`${(k * a) % m},${(k * b) % n}`, k]));
  const g = gcd(m, n);
  return (
    <Viz label="walking round a product of two cycles">
      <Controls>
        <Stepper label="m" value={m} min={2} max={7} onChange={setM} />
        <Stepper label="n" value={n} min={2} max={9} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${32 + 40 * n} ${8 + 40 * m}`} width={32 + 40 * n} height={8 + 40 * m} role="group" aria-label={`The elements of Z${m} × Z${n}`}>
        {Array.from({ length: m * n }, (_, i) => {
          const [r, c] = [Math.floor(i / n), i % n];
          const k = visit.get(`${r},${c}`);
          return (
            <g key={i} {...tap(`(${r}, ${c})${k === undefined ? "" : `, visited at step ${k}`}`, () => setX([r, c]), r === a && c === b)}>
              <rect x={30 + c * 40} y={4 + (m - 1 - r) * 40} width={38} height={38} fill={k === undefined ? "currentColor" : tint(k * 0.7, order, 0.5)} fillOpacity={k === undefined ? 0.06 : 1} stroke={r === a && c === b ? "var(--link)" : "none"} strokeWidth={3} />
              <text x={49 + c * 40} y={28 + (m - 1 - r) * 40} textAnchor="middle" fontSize={14} fill="currentColor">
                {k ?? ""}
              </text>
            </g>
          );
        })}
        {Array.from({ length: m }, (_, r) => (
          <text key={r} x={18} y={28 + (m - 1 - r) * 40} textAnchor="middle" fontSize={11} fill="currentColor" opacity={0.6}>
            {r}
          </text>
        ))}
      </svg>
      <Readout>
        Tap an element of Z{low(m)} × Z{low(n)} to walk by it. The step ({a}, {b}) comes home after {order} {order === 1 ? "move" : "moves"}: the first coordinate needs {oa}, the second needs {ob}, and lcm({oa}, {ob}) = {order}. {order === m * n ? `It visits every cell, so Z${low(m)} × Z${low(n)} is cyclic of order ${m * n}.` : g === 1 ? `This element misses some cells, but gcd(${m}, ${n}) = 1, so (1, 1) visits them all.` : `No element visits all ${m * n} cells: orders never exceed lcm(${m}, ${n}) = ${lcm(m, n)}, because gcd(${m}, ${n}) = ${g}.`}
      </Readout>
    </Viz>
  );
}
