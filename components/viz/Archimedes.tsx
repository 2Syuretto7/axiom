"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Circ, Poly, Stage, f, type Pt } from "./geo";

const SIDES = [3, 4, 5, 6, 8, 12, 24, 48, 96, 192];

/** Polygons inside and outside a circle of radius 1: their half-perimeters trap π. */
export function Archimedes() {
  const [i, setI] = useState(3);
  const n = SIDES[i];
  const inner: Pt[] = [];
  const outer: Pt[] = [];
  const R = 1 / Math.cos(Math.PI / n);
  for (let k = 0; k < n; k++) {
    const t = Math.PI / 2 + (2 * Math.PI * k) / n;
    inner.push({ x: Math.cos(t), y: Math.sin(t) });
    outer.push({ x: R * Math.cos(t), y: R * Math.sin(t) });
  }
  const lower = n * Math.sin(Math.PI / n);
  const upper = n * Math.tan(Math.PI / n);
  return (
    <Viz>
      <Controls>
        <Stepper label="Sides" value={i} min={0} max={SIDES.length - 1} onChange={setI} format={(v) => String(SIDES[v])} />
      </Controls>
      <Stage xmin={-R - 0.08} xmax={R + 0.08} ymin={-R - 0.08} ymax={R + 0.08} width={340} label={`A circle of radius 1 between regular polygons with ${n} sides. Half the inner perimeter is ${f(lower, 5)}; half the outer perimeter is ${f(upper, 5)}.`}>
        {(s) => (
          <>
            <Poly pts={outer} s={s} cls="tone-c" fill="currentColor" opacity={0.06} width={1.5} />
            <Circ c={{ x: 0, y: 0 }} r={1} s={s} width={2} />
            <Poly pts={inner} s={s} cls="tone-a" fill="currentColor" opacity={0.12} width={1.5} />
          </>
        )}
      </Stage>
      <p className="mono-line">
        <span className="tone-a">{f(lower, 6)}</span> &lt; π &lt; <span className="tone-c">{f(upper, 6)}</span>
      </p>
      <p className="mono-line">gap = {f(upper - lower, 6)}</p>
      <Readout>
        With {n} sides, half the perimeter of the inner polygon is {f(lower, 6)} and of the outer one {f(upper, 6)}. The circle is trapped between them, and so is π. Archimedes stopped at 96 sides.
      </Readout>
    </Viz>
  );
}
