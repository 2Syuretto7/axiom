"use client";

import { useState } from "react";
import { abs, arg, by, type C, c, Curve, minus, Paint, plus, polar, sample } from "./complex";
import { Circ, Handle, Seg, Stage } from "./geo";
import { Readout, Viz } from "./parts";
import { fmt } from "./plot";

/** Schwarz's chord construction for the temperature in a disc with a hot arc. */
export function PoissonDisc() {
  const [a, setA] = useState<C>(c(-0.35, 0.25));
  const [p, setP] = useState<C>(polar(1, -Math.PI / 2));
  const [q, setQ] = useState<C>(polar(1, Math.PI / 2));
  const through = (w: C, z: C) => {
    const d = minus(z, w);
    const t = (-2 * (w.x * d.x + w.y * d.y)) / (d.x * d.x + d.y * d.y);
    return plus(w, by(d, t));
  };
  const arc = (u: C, v: C) => (((arg(v) - arg(u)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const temp = (z: C) => (100 * arc(through(p, z), through(q, z))) / (2 * Math.PI);
  const p2 = through(p, a);
  const q2 = through(q, a);
  const hot = arc(p, q);
  const bow = (u: C, w: number, r = 1) => sample((t) => polar(r, arg(u) + t), 0, w, 100);
  let I0 = 0;
  for (let j = 0; j < 1000; j++) {
    const w = polar(1, arg(p) + ((j + 0.5) * hot) / 1000);
    I0 += ((1 - abs(a) ** 2) / abs(minus(w, a)) ** 2) * (hot / 1000);
  }
  return (
    <Viz label="temperature by looking through a">
      <Stage xmin={-1.45} xmax={1.45} ymin={-1.25} ymax={1.25} width={420} label="A disc whose rim is partly hot, a point a, and the hot arc projected through a">
        {(s) => (
          <>
            <Paint s={s} at={(z) => { if (abs(z) > 0.995) return [0, 0, 0, 0]; const t = temp(z) / 100; return [70 + 175 * t, 130 - 30 * t, 220 - 160 * t, 150]; }} />
            <Circ c={c(0)} r={1} s={s} width={1.5} />
            <Curve pts={bow(p, hot)} s={s} cls="tone-c" width={6} />
            <Curve pts={bow(p2, arc(p2, q2), 1.05)} s={s} cls="tone-b" width={5} />
            <Seg a={p} b={p2} s={s} dash="5 4" width={1.4} />
            <Seg a={q} b={q2} s={s} dash="5 4" width={1.4} />
            <Handle p={p} s={s} name="P" onMove={(z) => setP(by(z, 1 / Math.max(1e-6, abs(z))))} />
            <Handle p={q} s={s} name="Q" onMove={(z) => setQ(by(z, 1 / Math.max(1e-6, abs(z))))} />
            <Handle p={a} s={s} name="a" onMove={(z) => setA(abs(z) > 0.93 ? by(z, 0.93 / abs(z)) : z)} />
          </>
        )}
      </Stage>
      <Readout>
        The rim is at 100° from P round to Q and at 0° elsewhere. Seen through a, the hot arc covers {fmt(temp(a), 1)} % of the rim, the green arc. So the temperature at a is {fmt(temp(a), 1)}°. Poisson&apos;s integral, computed numerically, gives {fmt((100 * I0) / (2 * Math.PI), 1)}°. At the centre it is {fmt((100 * hot) / (2 * Math.PI), 1)}°, the plain mean.
      </Readout>
    </Viz>
  );
}
