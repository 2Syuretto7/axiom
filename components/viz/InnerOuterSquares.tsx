"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "disc" | "cardioid";
const SETS: Record<Key, { name: string; inside: (x: number, y: number) => boolean; area: number; areaText: string }> = {
  disc: { name: "disc x² + y² ≤ 1", inside: (x, y) => x * x + y * y <= 1, area: Math.PI, areaText: "π" },
  cardioid: {
    name: "region r ≤ 1 − cos θ, scaled by ½",
    inside: (x, y) => {
      const X = 2 * x - 1;
      const Y = 2 * y;
      const r = Math.hypot(X, Y);
      return r <= 1 - X / (r || 1) + 1e-12;
    },
    area: (3 * Math.PI) / 8,
    areaText: "3π/8",
  },
};

/** Munkres section 14 (Theorem 14.1): with a grid of squares, the squares inside S give a lower sum and the squares meeting S an upper sum for the indicator 1_S. The difference is the total area of the squares meeting the boundary, which tends to 0 exactly when the boundary has measure zero. */
export function InnerOuterSquares() {
  const [key, setKey] = useState<Key>("disc");
  const [n, setN] = useState(8);
  const S = SETS[key];
  const R = 1.1;
  const h = (2 * R) / n;
  const cells: { x: number; y: number; kind: 0 | 1 | 2 }[] = [];
  const k = 6;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x0 = -R + i * h;
      const y0 = -R + j * h;
      let ins = 0;
      let tot = 0;
      for (let a = 0; a <= k; a++)
        for (let b = 0; b <= k; b++) {
          tot++;
          if (S.inside(x0 + (a * h) / k, y0 + (b * h) / k)) ins++;
        }
      cells.push({ x: x0, y: y0, kind: ins === tot ? 2 : ins > 0 ? 1 : 0 });
    }
  const inner = cells.filter((c) => c.kind === 2).length * h * h;
  const outer = cells.filter((c) => c.kind > 0).length * h * h;
  return (
    <Viz label="Inner and outer squares of a region">
      <Controls>
        <Choice<Key> label="Region" value={key} onChange={setKey} options={(Object.keys(SETS) as Key[]).map((q) => ({ value: q, label: SETS[q].name }))} />
        <Stepper label="squares per side" value={n} min={2} max={60} onChange={setN} />
      </Controls>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={340} height={340} label={`The ${S.name} on a ${n} by ${n} grid: dark squares lie inside, light squares meet the boundary.`}>
        {(s) =>
          cells.map((c, i) =>
            c.kind === 0 ? null : (
              <rect key={i} x={s.x(c.x)} y={s.y(c.y + h)} width={s.x(h) - s.x(0)} height={s.y(0) - s.y(h)} fill="var(--link)" opacity={c.kind === 2 ? 0.55 : 0.18} stroke="currentColor" strokeOpacity={0.2} />
            ),
          )
        }
      </Plot>
      <Readout>{`Inner squares: area ${fmt(inner, 4)}. Squares meeting the region: area ${fmt(outer, 4)}. These are a lower and an upper sum for the indicator of the region, and the true area ${S.areaText} ≈ ${fmt(S.area, 4)} lies between them. The gap ${fmt(outer - inner, 4)} is the area of the squares meeting the boundary; it shrinks roughly in proportion to the side of a square, because the boundary curve has measure zero.`}</Readout>
    </Viz>
  );
}
