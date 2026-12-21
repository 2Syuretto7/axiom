"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Key = "wave" | "root" | "square";
const FUNCS: Record<Key, { name: string; f: (x: number) => number }> = {
  wave: { name: "y = ½ sin 6x + ½", f: (x) => 0.5 * Math.sin(6 * x) + 0.5 },
  root: { name: "y = √x", f: (x) => Math.sqrt(x) },
  square: { name: "y = x²", f: (x) => x * x },
};

/** Munkres section 11, exercise 6: the graph of a continuous function on [0, 1] has measure zero. Cut [0, 1] into n pieces and cover the graph over each piece by a rectangle as tall as the oscillation there; by uniform continuity the total area tends to 0. */
export function GraphCover() {
  const [key, setKey] = useState<Key>("wave");
  const [n, setN] = useState(6);
  const F = FUNCS[key];
  const boxes = Array.from({ length: n }, (_, i) => {
    const a = i / n;
    const b = (i + 1) / n;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k <= 60; k++) {
      const y = F.f(a + ((b - a) * k) / 60);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
    return { a, b, lo, hi };
  });
  const total = boxes.reduce((s, q) => s + (q.b - q.a) * (q.hi - q.lo), 0);
  const osc = Math.max(...boxes.map((q) => q.hi - q.lo));
  return (
    <Viz label="Covering the graph of a continuous function by thin rectangles">
      <Controls>
        <Choice<Key> label="Function" value={key} onChange={setKey} options={(Object.keys(FUNCS) as Key[]).map((k) => ({ value: k, label: FUNCS[k].name }))} />
        <Stepper label="rectangles n" value={n} min={1} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={-0.05} ymax={1.05} width={360} height={300} label={`The graph of ${F.name} on [0, 1], covered by ${n} rectangles of total area ${fmt(total, 4)}.`}>
        {(s) => (
          <>
            {boxes.map((q, i) => (
              <rect key={i} x={s.x(q.a)} y={s.y(q.hi)} width={s.x(q.b) - s.x(q.a)} height={Math.max(1, s.y(q.lo) - s.y(q.hi))} fill="var(--link)" opacity={0.3} stroke="var(--link)" />
            ))}
            <path d={curve(F.f, 0, 1, s)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>{`${n} rectangles of width ${fmt(1 / n, 4)}, the tallest of height ${fmt(osc, 4)}: total area ${fmt(total, 4)}, at most width × largest oscillation × n = ${fmt(osc, 4)}. As n grows the largest oscillation tends to 0 by uniform continuity, so the area can be made smaller than any ε > 0.`}</Readout>
    </Viz>
  );
}
