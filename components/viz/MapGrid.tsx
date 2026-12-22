"use client";

import { useState } from "react";
import { abs, type C, c, cos, Curve, exp, I, minus, over, Pair, plus, sample, show, times } from "./complex";
import { type GeoScale, Handle, Stage } from "./geo";
import { Readout, Viz } from "./parts";

type M = { f: (z: C) => C; name: string; box: [number, number, number, number]; out: number; start: C; say: (z: C) => string; step: number; cut?: number };
const PI = Math.PI;
const MAPS: Record<string, M> = {
  square: { f: (z) => times(z, z), name: "z²", box: [-2, 2, -2, 2], out: 4.6, start: c(0.5, 0.5), step: 0.25, say: (z) => `Lengths are multiplied by about |2z| = ${(2 * abs(z)).toFixed(2)}. At 0 the angles double.` },
  exp: { f: exp, name: "e^z", box: [-2, 2, -PI, PI], out: 7.6, start: c(0.5, 0.5), step: PI / 8, say: (z) => `Lengths are multiplied by about e^x = ${Math.exp(z.x).toFixed(2)}, and directions turn by y = ${z.y.toFixed(2)}.` },
  cos: { f: cos, name: "cos z", box: [0, PI, -2, 2], out: 3.9, start: c(1, 0.5), step: PI / 12, say: () => "Horizontal lines become ellipses, vertical lines hyperbolas, all with the foci −1 and 1." },
  cayley: { f: (z) => over(minus(z, I), plus(z, I)), name: "(z − i)/(z + i)", box: [-4, 4, 0, 8], out: 1.15, start: c(0.5, 0.5), step: 0.5, say: () => "The upper half-plane goes to the disc, the real axis to the unit circle, and i to 0." },
};

/** A grid of small squares and its image under a function; a block of the grid can be dragged about. */
export function MapGrid({ map = "square" }: Record<string, string>) {
  const m = MAPS[map] ?? MAPS.square;
  const [p, setP] = useState<C>(m.start);
  const [x0, x1, y0, y1] = m.box;
  const d = m.step;
  const nx = Math.round((x1 - x0) / d);
  const ny = Math.round((y1 - y0) / d);
  const hor = Array.from({ length: ny + 1 }, (_, k) => sample((x) => c(x, y0 + k * d), x0, x0 + nx * d, 120));
  const ver = Array.from({ length: nx + 1 }, (_, k) => sample((y) => c(x0 + k * d, y), y0, y1, 120));
  const e = d;
  const sq = [
    ...sample((t) => plus(p, c(t, 0)), 0, e, 14),
    ...sample((t) => plus(p, c(e, t)), 0, e, 14),
    ...sample((t) => plus(p, c(e - t, e)), 0, e, 14),
    ...sample((t) => plus(p, c(0, e - t)), 0, e, 14),
  ];
  const pad = 0.12 * (x1 - x0);
  const grid = (s: GeoScale, f: (z: C) => C) => (
    <>
      {hor.map((h, k) => <Curve key={`h${k}`} pts={h.map(f)} s={s} cls="tone-a" width={1} opacity={0.75} />)}
      {ver.map((h, k) => <Curve key={`v${k}`} pts={h.map(f)} s={s} cls="tone-b" width={1} opacity={0.75} />)}
      <Curve pts={sq.map(f)} s={s} cls="tone-c" fill="currentColor" closed />
    </>
  );
  return (
    <Viz label={`the mapping w = ${m.name}`}>
      <Pair
        left={
          <Stage xmin={x0 - pad} xmax={x1 + pad} ymin={y0 - pad} ymax={y1 + pad} axes label="A square grid in the z-plane">
            {(s) => (
              <>
                {grid(s, (z) => z)}
                <Handle p={p} s={s} name="z" onMove={setP} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-m.out} xmax={m.out} ymin={-m.out} ymax={m.out} axes label="The image of the grid in the w-plane">
            {(s) => grid(s, m.f)}
          </Stage>
        }
      />
      <Readout>
        z = {show(p)} goes to w = {show(m.f(p))}. {m.say(p)} Blue lines go to blue curves, green to green, and they still cross at right angles.
      </Readout>
    </Viz>
  );
}
