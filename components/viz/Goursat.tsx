"use client";

import { useState } from "react";
import { abs, by, type C, c, exp, minus, plus, polar, sample, times } from "./complex";
import { Handle, Poly, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const cut = (t: C[], k: number): C[] => {
  const m = [by(plus(t[0], t[1]), 0.5), by(plus(t[1], t[2]), 0.5), by(plus(t[2], t[0]), 0.5)];
  return [[t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], [m[1], m[2], m[0]]][k];
};
const has = (t: C[], p: C) => {
  const q = t.map((a, j) => {
    const b = t[(j + 1) % 3];
    return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  });
  return q.every((v) => v >= -1e-9) || q.every((v) => v <= 1e-9);
};

/** Goursat's proof: nested triangles close in on a point, and there f is almost linear. */
export function Goursat() {
  const [n, setN] = useState(2);
  const [p, setP] = useState<C>(c(0.4, 0.3));
  const big = [c(-2, -1.4), c(2.2, -1), c(0.2, 2)];
  const chain = [big];
  for (let k = 0; k < n; k++) {
    const t = chain[k];
    const j = [0, 1, 2, 3].find((i) => has(cut(t, i), p)) ?? 3;
    chain.push(cut(t, j));
  }
  const size = (t: C[]) => {
    const l = t.map((a, k) => abs(minus(a, t[(k + 1) % 3])));
    return { d: Math.max(...l), p: l[0] + l[1] + l[2] };
  };
  const s0 = size(big);
  const s1 = size(chain[n]);
  // For f = e^z: how far the tangent map at p misses f, divided by the distance.
  const eps = Math.max(...sample((v) => polar(s1.d, v), 0, 2 * Math.PI, 40).map((h) => abs(minus(minus(exp(plus(p, h)), exp(p)), times(exp(p), h))) / s1.d));
  return (
    <Viz label="cut into four, keep one">
      <Controls>
        <Stepper label="cuts" value={n} min={0} max={8} onChange={setN} />
      </Controls>
      <Stage xmin={-2.8} xmax={2.8} ymin={-1.8} ymax={2.3} label="Nested triangles closing in on a point">
        {(s) => (
          <>
            {chain.map((t, k) => (
              <g key={k}>
                {k < n ? <Poly pts={cut(t, 3)} s={s} width={1} /> : null}
                <Poly pts={t} s={s} cls={k === n ? "tone-c" : "tone-a"} fill={k === n ? "currentColor" : "none"} opacity={0.35} width={k === n ? 2.4 : 1.4} />
              </g>
            ))}
            <Handle p={p} s={s} name="z₀" r={4} onMove={setP} constrain={(q) => (has(big, q) ? q : p)} snap={0.01} />
          </>
        )}
      </Stage>
      <Readout>
        Number of small triangles: 4^{n} = {4 ** n}. Perimeter times diameter of the red one: {(s1.d * s1.p).toPrecision(3)}, which is {(s0.d * s0.p).toFixed(1)}/4^{n}. These two cancel. What is left is the error of the linear approximation, for f = e^z about {eps.toPrecision(2)}, and it goes to 0.
      </Readout>
    </Viz>
  );
}
