"use client";

import { useState } from "react";
import { abs, arg, type C, c, show, times } from "./complex";
import { Dot, Handle, Poly, Stage } from "./geo";
import { Readout, Viz } from "./parts";

/** Multiplying by w turns and stretches the whole plane: the triangle 0, 1, z goes to 0, w, zw. */
export function ComplexProduct() {
  const [z, setZ] = useState<C>(c(1, 1));
  const [w, setW] = useState<C>(c(1.2, 0.8));
  const p = times(z, w);
  const o = c(0);
  const deg = (v: C) => Math.round((arg(v) * 180) / Math.PI);
  return (
    <Viz label="multiplication is a turn and a stretch">
      <Stage xmin={-4} xmax={4} ymin={-3} ymax={3.5} grid axes label="The triangle 0, 1, z and its image 0, w, zw">
        {(s) => (
          <>
            <Poly pts={[o, c(1), z]} s={s} cls="tone-a" fill="currentColor" opacity={0.18} />
            <Poly pts={[o, w, p]} s={s} cls="tone-b" fill="currentColor" opacity={0.18} />
            <Dot p={c(1)} s={s} name="1" offset={{ x: 8, y: 18 }} />
            <Dot p={p} s={s} name="zw" cls="tone-b" />
            <Handle p={z} s={s} name="z" onMove={setZ} />
            <Handle p={w} s={s} name="w" onMove={setW} />
          </>
        )}
      </Stage>
      <Readout>
        Lengths multiply: {abs(z).toFixed(2)} · {abs(w).toFixed(2)} = {abs(p).toFixed(2)}. Angles add: {deg(z)}° + {deg(w)}° gives {deg(p)}°{Math.abs(deg(z) + deg(w) - deg(p)) > 2 ? " (after a full turn)" : ""}. zw = {show(p)}.
      </Readout>
    </Viz>
  );
}
