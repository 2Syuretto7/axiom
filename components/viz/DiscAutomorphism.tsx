"use client";

import { useState } from "react";
import { abs, by, type C, c, conj, Curve, minus, over, polar, sample, show, times } from "./complex";
import { Circ, Dot, Handle, type Pt, Stage } from "./geo";
import { Readout, Viz } from "./parts";

/** The automorphism ψ_a of the unit disc, which exchanges 0 and a. */
export function DiscAutomorphism() {
  const [a, setA] = useState<C>(c(0.5, 0.3));
  const [z, setZ] = useState<C>(c(-0.4, 0.4));
  const f = (w: C) => over(minus(a, w), minus(c(1), times(conj(a), w)));
  const inside = (p: Pt) => (abs(p) > 0.94 ? by(p, 0.94 / abs(p)) : p);
  const rings = [0.2, 0.4, 0.6, 0.8].map((r) => sample((t) => polar(r, t), 0, 2 * Math.PI));
  const rays = Array.from({ length: 12 }, (_, k) => sample((r) => polar(r, (k * Math.PI) / 6), 0, 1, 40));
  const q = abs(a) < 1e-9 ? c(0) : by(a, (1 - Math.sqrt(1 - abs(a) ** 2)) / abs(a) ** 2);
  return (
    <Viz label="moving the disc into itself">
      <Stage xmin={-1.15} xmax={1.15} ymin={-1.1} ymax={1.1} width={430} label="The polar net of the disc and its image under ψ_a">
        {(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} width={2.5} />
            {rings.map((r, k) => <Curve key={k} pts={r.map(f)} s={s} cls="tone-a" width={1.2} />)}
            {rays.map((r, k) => <Curve key={k} pts={r.map(f)} s={s} cls="tone-b" width={1.2} />)}
            <Dot p={c(0)} s={s} name="0" offset={{ x: -10, y: 14 }} />
            <Dot p={q} s={s} cls="tone-c" />
            <Dot p={f(z)} s={s} name="ψ(z)" cls="tone-c" />
            <Handle p={a} s={s} name="a" onMove={setA} constrain={inside} snap={0.01} step={0.05} />
            <Handle p={z} s={s} name="z" onMove={setZ} constrain={inside} snap={0.01} step={0.05} />
          </>
        )}
      </Stage>
      <Readout>
        ψ exchanges 0 and a = {show(a)}, and z = {show(z)} with ψ(z) = {show(f(z))}. The nameless red point is fixed. Circles about 0 go to circles round a, and the rays from 0 go to arcs perpendicular to the boundary.
      </Readout>
    </Viz>
  );
}
