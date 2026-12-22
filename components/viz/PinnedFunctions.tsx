"use client";

import { useState } from "react";
import { Dot, Poly, sampled, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Two curves with a bounded slope that agree at some pins. */
export function PinnedFunctions() {
  const [n, setN] = useState(4);
  const [m, setM] = useState(4);
  const gap = 1 / n;
  const g = (sign: number) => (x: number) => {
    const i = Math.min(n - 1, Math.floor(x * n));
    const d = Math.min(x - i * gap, (i + 1) * gap - x);
    return Math.max(-1, Math.min(1, sign * (i % 2 ? -1 : 1) * m * d));
  };
  const wide = (f: (x: number) => number) => sampled(f, 0, 1, 960).map((p) => ({ x: 4 * p.x, y: p.y }));
  const far = Math.min(2, m * gap);
  return (
    <Viz label="functions pinned together">
      <Controls>
        <Stepper label="intervals between pins" value={n} min={1} max={16} onChange={setN} />
        <Stepper label="greatest slope" value={m} min={1} max={16} onChange={setM} />
      </Controls>
      <Stage xmin={-0.12} xmax={4.12} ymin={-1.15} ymax={1.15} width={560} label="Two curves that meet at the pins">
        {(s) => (
          <>
            <Poly pts={[...wide(g(1)), ...wide(g(-1)).reverse()]} s={s} fill="var(--link)" opacity={0.12} width={0} />
            <Trace pts={wide(g(1))} s={s} cls="tone-a" width={2.4} />
            <Trace pts={wide(g(-1))} s={s} cls="tone-c" width={2.4} />
            {Array.from({ length: n + 1 }, (_, i) => <Dot key={i} p={{ x: (4 * i) / n, y: 0 }} s={s} />)}
          </>
        )}
      </Stage>
      <Readout>{`The worst that can happen: between two pins the curves are ${far.toFixed(2)} apart${m * gap > 2 ? ", the whole height of the picture" : " (greatest slope times distance of the pins)"}. To force them within 0.25 of each other everywhere you need ${4 * m} intervals for this slope.`}</Readout>
    </Viz>
  );
}
