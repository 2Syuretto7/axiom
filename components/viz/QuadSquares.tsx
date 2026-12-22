"use client";

import { useState } from "react";
import { abs, arg, by, type C, c, minus, over, plus, times } from "./complex";
import { Dot, Handle, Poly, Seg, Stage } from "./geo";
import { Readout, Viz } from "./parts";

/** Squares on the sides of a quadrilateral: the segments joining opposite centres are equal and perpendicular. */
export function QuadSquares() {
  const [q, setQ] = useState<C[]>([c(-1.5, -1), c(1.5, -1.5), c(2, 1), c(-1, 1.5)]);
  const side = q.map((a, k) => {
    const b = q[(k + 1) % 4];
    const out = times(minus(b, a), c(0, -1));
    return { sq: [a, b, plus(b, out), plus(a, out)], m: by(plus(plus(a, b), out), 0.5) };
  });
  const [p, r, t, u] = side.map((x) => x.m);
  const A = minus(t, p);
  const B = minus(u, r);
  const angle = Math.abs((arg(over(B, A)) * 180) / Math.PI);
  return (
    <Viz label="four squares on any quadrilateral">
      <Stage xmin={-6} xmax={6} ymin={-5} ymax={5} grid label="A quadrilateral with squares on its sides">
        {(s) => (
          <>
            {side.map((x, k) => <Poly key={k} pts={x.sq} s={s} cls="tone-a" fill="currentColor" opacity={0.12} width={1.2} />)}
            <Poly pts={q} s={s} fill="currentColor" opacity={0.08} />
            <Seg a={p} b={t} s={s} cls="tone-c" width={3} />
            <Seg a={r} b={u} s={s} cls="tone-b" width={3} />
            {side.map((x, k) => <Dot key={k} p={x.m} s={s} />)}
            {q.map((z, k) => <Handle key={k} p={z} s={s} name={"ABCD"[k]} onMove={(v) => setQ(q.map((o, j) => (j === k ? v : o)))} />)}
          </>
        )}
      </Stage>
      <Readout>
        The two coloured segments have the lengths {abs(A).toFixed(3)} and {abs(B).toFixed(3)}, and the angle between them is {Math.round(angle)}°. Drag the corners, also across each other.
      </Readout>
    </Viz>
  );
}
