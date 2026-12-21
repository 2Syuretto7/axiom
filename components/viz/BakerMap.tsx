"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** Strogatz section 12.1: the baker's map B(x, y) = (2x, ay) for x ≤ ½ and (2x − 1, ay + ½) for x &gt; ½, with 0 &lt; a ≤ ½. It stretches the unit square horizontally, squashes it vertically and stacks the two halves, like a baker kneading dough. After n steps the square has become 2ⁿ horizontal strips of height aⁿ; their limit is the attractor, the product of an interval and a Cantor set, of box dimension 1 + log 2 / log(1/a). */
export function BakerMap() {
  const [n, setN] = useState(3);
  const [k, setK] = useState(3);
  const a = k / 10;
  let strips: number[] = [0];
  for (let i = 0; i < n; i++) strips = strips.flatMap((y) => [a * y, a * y + 0.5]);
  const h = a ** n;
  const S = 360;
  const dim = 1 + Math.log(2) / Math.log(1 / a);
  return (
    <Viz label="The baker's map">
      <Controls>
        <Stepper label="iterations n" value={n} min={0} max={7} onChange={setN} />
        <Stepper label="a" value={k} min={1} max={5} onChange={setK} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <svg viewBox={`0 0 ${S + 40} ${S + 40}`} role="img" aria-label={`The image of the unit square after ${n} iterations of the baker's map with a = ${fmt(a, 1)}.`} style={{ width: "100%", maxWidth: S + 40 }}>
        <rect x={20} y={20} width={S} height={S} fill="none" stroke="currentColor" strokeOpacity={0.5} />
        {strips.map((y, i) => (
          <rect key={i} x={20} y={20 + S - (y + h) * S} width={S} height={Math.max(0.4, h * S)} fill="var(--link)" opacity={0.85} />
        ))}
      </svg>
      <Readout>
        After {n} iterations the square has become {strips.length} strips of height a^{n} = {fmt(h, 5)}, with total area (2a)^{n} = {fmt((2 * a) ** n, 4)}
        {a === 0.5 ? ": for a = ½ the map preserves area and the strips fill the square." : `. The strips converge to the attractor, an interval times a Cantor set, of box dimension 1 + log 2 / log(1/a) = ${fmt(dim, 3)}.`}
      </Readout>
    </Viz>
  );
}
