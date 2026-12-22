"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, fromZeros, minus, plus, polar, zeros } from "./complex";
import { Dot, Handle, Poly, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const hull = (p: C[]): C[] => {
  const q = [...p].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (l: C[]) => {
    const o: C[] = [];
    for (const v of l) {
      while (o.length > 1 && (o[o.length - 1].x - o[o.length - 2].x) * (v.y - o[o.length - 2].y) - (o[o.length - 1].y - o[o.length - 2].y) * (v.x - o[o.length - 2].x) <= 0) o.pop();
      o.push(v);
    }
    return o.slice(0, -1);
  };
  return [...half(q), ...half(q.reverse())];
};

/** The zeros of a polynomial can be dragged; the zeros of its derivative stay in their convex hull. */
export function GaussLucas() {
  const [z, setZ] = useState<C[]>([c(-2, -1), c(2, -1.5), c(0.5, 2), c(-0.5, 0.5)]);
  const [t, setT] = useState<C>(c(0.8, 0));
  const a = fromZeros(z);
  const d = zeros(a.slice(1).map((k, j) => by(k, j + 1)));
  const push = z.map((w) => {
    const h = minus(t, w);
    return by(h, 0.8 / Math.max(0.04, abs(h) ** 2));
  });
  const sum = push.reduce(plus, c(0));
  return (
    <Viz label="critical points are caught between the zeros">
      <Controls>
        <Stepper label="number of zeros" value={z.length} min={2} max={6} onChange={(n) => setZ(n < z.length ? z.slice(0, n) : [...z, [c(1.5, 0.8), c(-2, 1.5)][n - 5] ?? polar(1.8, n)])} />
      </Controls>
      <Stage xmin={-3.4} xmax={3.4} ymin={-2.6} ymax={2.6} grid axes label="Zeros, their convex hull, critical points, and the pushes on a test point">
        {(s) => (
          <>
            <Poly pts={hull(z)} s={s} cls="tone-a" fill="currentColor" opacity={0.12} width={1.2} />
            {d.map((w, k) => <Dot key={k} p={w} s={s} cls="tone-c" />)}
            {push.map((v, k) => <Arrow key={k} a={t} b={plus(t, v)} s={s} width={1.4} opacity={0.6} />)}
            <Arrow a={t} b={plus(t, sum)} s={s} cls="tone-b" width={3} />
            {z.map((w, k) => <Handle key={k} p={w} s={s} name={`z${"₁₂₃₄₅₆"[k]}`} onMove={(v) => setZ(z.map((o, j) => (j === k ? v : o)))} />)}
            <Handle p={t} s={s} name="test" onMove={setT} r={5} snap={0.01} step={0.05} labelOffset={{ x: 0, y: 20 }} />
          </>
        )}
      </Stage>
      <Readout>
        Red: the zeros of P′. Each zero of P pushes the test point with the force 1/distance (thin arrows). The total push (green) has the length {(abs(sum) / 0.8).toFixed(2)}. Bring the test point to a red dot: the forces balance. Outside the blue hull they never do.
      </Readout>
    </Viz>
  );
}
