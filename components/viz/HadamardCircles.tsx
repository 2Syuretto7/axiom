"use client";

import { useState } from "react";
import { abs, c, polar } from "./complex";
import { Circ, Dot, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Circles that avoid small discs about the zeros, found with shadows on the axis. */
export function HadamardCircles() {
  const [r, setR] = useState(2.3);
  const [size, setSize] = useState(3);
  const zs = Array.from({ length: 13 }, (_, j) => { const n = j + 1; const a = 0.72 * n ** 0.72; return { a: polar(a, 2.4 * n), d: (size / 10) * a ** -1.1 }; });
  const hits = zs.filter((q) => Math.abs(abs(q.a) - r) < q.d);
  const total = zs.reduce((s, q) => s + 2 * q.d, 0);
  return (
    <Viz label="finding a free circle">
      <Controls>
        <Stepper label="radius" value={r} min={0.8} max={4.6} step={0.05} onChange={setR} format={(x) => x.toFixed(2)} />
        <Stepper label="size of the discs" value={size} min={1} max={6} onChange={setSize} />
      </Controls>
      <Stage xmin={-5} xmax={5} ymin={-4.7} ymax={4.7} width={440} label="Zeros with small discs, their shadows on the axis and a circle" grid={false} axes>
        {(s) => (
          <>
            {zs.map((q, j) => (
              <g key={j}>
                <circle cx={s.x(q.a.x)} cy={s.y(q.a.y)} r={q.d * s.k} fill="var(--error)" fillOpacity={0.3} stroke="var(--error)" />
                <circle cx={s.x(q.a.x)} cy={s.y(q.a.y)} r={2} fill="currentColor" />
                <Seg a={c(abs(q.a) - q.d)} b={c(abs(q.a) + q.d)} s={s} cls="tone-c" width={7} />
              </g>
            ))}
            <Circ c={c(0)} r={r} s={s} cls={hits.length ? "tone-c" : "tone-b"} width={3} />
            <Dot p={c(r)} s={s} name="r" cls={hits.length ? "tone-c" : "tone-b"} />
          </>
        )}
      </Stage>
      <Readout>
        {hits.length ? `This circle runs through ${hits.length} ${hits.length === 1 ? "disc" : "discs"}, because r lies in ${hits.length === 1 ? "its shadow" : "their shadows"} on the axis.` : "This circle is free: r lies in no shadow. On it the product is bounded below."} The shadows of the discs drawn have the total length {fmt(total, 2)}. {total < 4 ? "They cannot cover the axis up to 4.6, so free circles must exist." : "They are too long to guarantee a free circle; for zeros farther out the discs are smaller."}
      </Readout>
    </Viz>
  );
}
