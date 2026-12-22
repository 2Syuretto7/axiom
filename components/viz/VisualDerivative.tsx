"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, minus, over, Pair, polar, pow, show, times } from "./complex";
import { Dot, Handle, Poly, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** The derivative of a power, read off from a small turn of z. */
export function VisualDerivative() {
  const [a, setA] = useState(3);
  const [z, setZ] = useState<C>(c(1, 0.5));
  const [d, setD] = useState(10);
  const e = (d * Math.PI) / 180;
  const w = pow(z, a);
  const z2 = times(z, polar(1, e));
  const w2 = times(w, polar(1, a * e));
  const q = over(minus(w2, w), minus(z2, z));
  const v = by(pow(z, a - 1), a);
  return (
    <Viz label="turn z a little">
      <Controls>
        <Stepper label="power a" value={a} min={-2} max={3} step={0.5} onChange={setA} format={(n) => String(n).replace("-", "−")} />
        <Stepper label="small turn" value={d} min={1} max={30} onChange={setD} format={(n) => `${n}°`} />
      </Controls>
      <Pair
        names={["z turns by dθ", "w = z^a turns by a dθ"]}
        left={
          <Stage xmin={-2} xmax={2} ymin={-2} ymax={2} grid axes label="z and its small turn">
            {(s) => (
              <>
                <Poly pts={[c(0), z, z2]} s={s} cls="tone-a" fill="currentColor" opacity={0.2} width={1} />
                <Arrow a={z} b={z2} s={s} cls="tone-c" width={3} />
                <Handle p={z} s={s} name="z" onMove={(p) => setZ(abs(p) < 0.3 ? c(0.5) : p)} labelOffset={{ x: 14, y: 14 }} />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-3} xmax={3} ymin={-3} ymax={3} grid axes label="w and its small turn">
            {(s) => (
              <>
                <Poly pts={[c(0), w, w2]} s={s} cls="tone-b" fill="currentColor" opacity={0.2} width={1} />
                <Arrow a={w} b={w2} s={s} cls="tone-c" width={3} />
                <Dot p={w} s={s} name="w" offset={{ x: 14, y: 14 }} />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        Red arrow divided by red arrow: {show(q, 3)}. The formula a z^(a−1) gives {show(v, 3)}. Make the turn smaller and they agree better and better.
      </Readout>
    </Viz>
  );
}
