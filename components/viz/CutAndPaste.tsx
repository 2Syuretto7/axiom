"use client";

import { useState } from "react";
import { type GeoScale, Label, Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const mix = (p: Pt, q: Pt, t: number): Pt => ({ x: (1 - t) * p.x + t * q.x, y: (1 - t) * p.y + t * q.y });
const S = 1.9;
const ONE: Pt[] = [{ x: 0, y: 0 }, { x: S, y: 0 }, { x: S, y: S }];
/** Places of the corners p₀, p₂, p₃ of the second triangle: in the square, pulled away, turned over, sewn on. */
const TWO: Pt[][] = [
  [{ x: 0, y: 0 }, { x: S, y: S }, { x: 0, y: S }],
  [{ x: -0.55, y: 0.55 }, { x: S - 0.55, y: S + 0.55 }, { x: -0.55, y: S + 0.55 }],
  [{ x: S + 0.75, y: S }, { x: 2 * S + 0.75, y: 0 }, { x: S + 0.75, y: 0 }],
  [{ x: S, y: S }, { x: 2 * S, y: 0 }, { x: S, y: 0 }],
];
const SAY = [
  "The Klein bottle: a b a⁻¹ b. A cut c is marked.",
  "Cut along c. Two pieces: a b c⁻¹ and c a⁻¹ b.",
  "The second piece has been turned over and carried to the other side. It now reads b⁻¹ a c⁻¹.",
  "The pieces are sewn together along b. Round the edge we read a a c⁻¹ c⁻¹: the connected sum of two projective planes.",
];
/** From the word of the Klein bottle to that of two projective planes. */
export function CutAndPaste() {
  const [k, setK] = useState(0);
  const phase = Math.min(2, Math.floor(k / 8));
  const t = k / 8 - phase;
  const two = TWO[0].map((_, i) => mix(TWO[phase][i], TWO[phase + 1][i], t * t * (3 - 2 * t)));
  const side = (p: Pt, q: Pt, cls: string, name: string, c: Pt, s: GeoScale, dash?: string) => {
    const m = mix(p, q, 0.5); const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; const v = { x: (q.x - p.x) / d, y: (q.y - p.y) / d };
    const o = Math.hypot(m.x - c.x, m.y - c.y) || 1;
    return <g className={cls}><Seg a={p} b={q} s={s} width={3.4} dash={dash} /><Poly pts={[mix(p, q, 0.5 + 0.14 / d), { x: m.x - 0.09 * v.x - 0.1 * v.y, y: m.y - 0.09 * v.y + 0.1 * v.x }, { x: m.x - 0.09 * v.x + 0.1 * v.y, y: m.y - 0.09 * v.y - 0.1 * v.x }]} s={s} fill="currentColor" opacity={1} width={0.5} /><Label p={{ x: m.x + (0.24 * (m.x - c.x)) / o, y: m.y + (0.24 * (m.y - c.y)) / o - 0.06 }} s={s}>{name}</Label></g>;
  };
  const c1 = { x: (2 * S) / 3, y: S / 3 };
  const c2 = { x: (two[0].x + two[1].x + two[2].x) / 3, y: (two[0].y + two[1].y + two[2].y) / 3 };
  return (
    <Viz label="cutting and pasting the Klein bottle">
      <Controls>
        <Stepper label="progress" value={k} min={0} max={24} onChange={setK} format={(v) => `${Math.round((100 * v) / 24)} %`} />
        <button type="button" className="viz-button" onClick={() => setK(k >= 24 ? 0 : 8 * (Math.floor(k / 8) + 1))}>{k >= 24 ? "Back to the start" : "Next step"}</button>
      </Controls>
      <Stage xmin={-1.1} xmax={5} ymin={-0.5} ymax={2.9} width={600} label="A square cut into two triangles that are pasted together again">
        {(s) => (
          <>
            <Poly pts={ONE} s={s} fill="currentColor" opacity={0.08} width={0} />
            <Poly pts={two} s={s} fill="currentColor" opacity={0.16} width={0} />
            {side(ONE[0], ONE[1], "tone-a", "a", c1, s)}
            {side(ONE[1], ONE[2], "tone-c", "b", c1, s, k === 24 ? "5 5" : undefined)}
            {side(ONE[0], ONE[2], "tone-b", "c", c1, s, k === 0 ? "5 5" : undefined)}
            {side(two[2], two[1], "tone-a", "a", c2, s)}
            {k < 24 && side(two[2], two[0], "tone-c", "b", c2, s)}
            {k > 0 && side(two[0], two[1], "tone-b", "c", c2, s)}
          </>
        )}
      </Stage>
      <Readout>{k % 8 === 0 ? SAY[k / 8] : SAY[phase + 1]}</Readout>
    </Viz>
  );
}
