"use client";

import { useState } from "react";
import { c } from "./complex";
import { Circ, Stage } from "./geo";
import { Controls, NumberField, Readout, Viz } from "./parts";
import { fmt } from "./plot";

/** Points of the square net on a circle, and the divisors that count them. */
export function TwoSquares() {
  const [n, setN] = useState(25);
  const r = Math.sqrt(n);
  const R = Math.floor(r) + 1;
  const net = Array.from({ length: 2 * R + 1 }, (_, i) => i - R).flatMap((x) => Array.from({ length: 2 * R + 1 }, (_, j) => c(x, j - R)));
  const on = net.filter((p) => p.x * p.x + p.y * p.y === n);
  const divisors = Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
  const one = divisors.filter((d) => d % 4 === 1);
  const three = divisors.filter((d) => d % 4 === 3);
  const inside = net.filter((p) => p.x * p.x + p.y * p.y <= n).length - 1;
  const list = (d: number[]) => (d.length ? d.join(", ") : "none");
  return (
    <Viz label="whole points on a circle">
      <Controls><NumberField label="n" value={n} min={1} max={200} onChange={setN} /></Controls>
      <Stage xmin={-R - 0.6} xmax={R + 0.6} ymin={-R - 0.6} ymax={R + 0.6} width={440} label={`Circle x squared plus y squared equal to ${n} and the net of whole points`} axes>
        {(s) => (
          <>
            {net.map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={p.x * p.x + p.y * p.y <= n ? 2.2 : 1.5} fill="currentColor" opacity={p.x * p.x + p.y * p.y <= n ? 0.65 : 0.3} />)}
            <Circ c={c(0)} r={r} s={s} cls="tone-a" width={2} />
            {on.map((p, i) => <circle key={i} cx={s.x(p.x)} cy={s.y(p.y)} r={5.5} fill="currentColor" className="tone-c" />)}
          </>
        )}
      </Stage>
      <Readout>Points on the circle: r₂({n}) = {on.length}. Divisors 4k + 1: {list(one)}. Divisors 4k + 3: {list(three)}. 4·({one.length} − {three.length}) = {4 * (one.length - three.length)}. The average of r₂(1), …, r₂({n}) is {fmt(inside / n, 3)}.</Readout>
    </Viz>
  );
}
