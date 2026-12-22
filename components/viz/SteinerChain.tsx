"use client";

import { useState } from "react";
import { abs, type C, c, minus, over, plus, polar, times } from "./complex";
import { Circ, circumcentre, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** A ring of touching circles between two circles, made from a concentric one by a Möbius map of the disc. */
export function SteinerChain() {
  const [n, setN] = useState(7);
  const [a, setA] = useState(5);
  const [t, setT] = useState(0);
  const q = Math.sin(Math.PI / n);
  const r = (1 - q) / (1 + q);
  const rho = (1 - r) / 2;
  const A = c(a / 10);
  const f = (z: C) => over(plus(z, A), plus(c(1), times(A, z)));
  const image = (m: C, R: number) => {
    const p = [0, 2.1, 4.2].map((v) => f(plus(m, polar(R, v))));
    const w = circumcentre(p[0], p[1], p[2]) ?? c(0);
    return { m: w, r: abs(minus(w, p[0])) };
  };
  const chain = Array.from({ length: n }, (_, k) => image(polar((1 + r) / 2, ((2 * k + t / 6) * Math.PI) / n), rho));
  const inner = image(c(0), r);
  return (
    <Viz label="Steiner's chain">
      <Controls>
        <Stepper label="circles in the chain" value={n} min={3} max={16} onChange={setN} />
        <Stepper label="off centre" value={a} min={0} max={8} onChange={setA} format={(k) => (k / 10).toFixed(1)} />
        <Stepper label="roll the chain" value={t} min={0} max={24} onChange={setT} />
      </Controls>
      <Stage xmin={-1.15} xmax={1.15} ymin={-1.1} ymax={1.1} width={420} label="A closed chain of touching circles">
        {(s) => (
          <>
            <Circ c={c(0)} r={1} s={s} width={2.5} />
            <Circ c={inner.m} r={inner.r} s={s} width={2.5} />
            {chain.map((k, j) => (
              <g key={j} className={j === 0 ? "tone-c" : "tone-a"}>
                <circle cx={s.x(k.m.x)} cy={s.y(k.m.y)} r={k.r * s.k} fill="currentColor" fillOpacity={0.2} stroke="currentColor" strokeWidth={1.6} />
              </g>
            ))}
          </>
        )}
      </Stage>
      <Readout>
        Roll the chain: the circles change their sizes, but it closes from every starting place. Put “off centre” to 0 and you see why. With concentric circles this is obvious, and a Möbius map carries it over.
      </Readout>
    </Viz>
  );
}
