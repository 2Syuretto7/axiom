"use client";

import { useMemo, useState } from "react";
import { abs, by, type C, c, conj, Curve, minus, over, plus, polar, sample, times } from "./complex";
import { Circ, Handle, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";
import { fmt } from "./plot";

const TILINGS = { p54: [5, 4], p73: [7, 3], p45: [4, 5], p64: [6, 4], p38: [3, 8] } as const;
type Tiling = keyof typeof TILINGS;
const halfTurn = (a: C, z: C) => over(minus(a, z), minus(c(1), times(conj(a), z)));
/** Tiles of a regular tiling as lists of corners, built by reflecting in sides. */
function tiles(p: number, q: number, max: number): C[][] {
  const r = Math.sqrt((Math.tan(Math.PI / 2 - Math.PI / q) - Math.tan(Math.PI / p)) / (Math.tan(Math.PI / 2 - Math.PI / q) + Math.tan(Math.PI / p)));
  const first = Array.from({ length: p }, (_, j) => polar(r, ((2 * j + 1) * Math.PI) / p));
  const mid = (t: C[]) => by(t.reduce((s, z) => plus(s, z), c(0)), 1 / t.length);
  const out = [first];
  const seen = new Set<string>(["0,0"]);
  // reflection of z in the h-line through u and v: move u to 0, then it is a diameter
  const flip = (u: C, v: C, z: C) => { const v1 = halfTurn(u, v); const z1 = halfTurn(u, z); const d = by(v1, 1 / abs(v1)); return halfTurn(u, times(times(d, d), conj(z1))); };
  for (let i = 0; i < out.length && out.length < max; i++) {
    const t = out[i];
    for (let j = 0; j < p; j++) {
      const u = t[j];
      const v = t[(j + 1) % p];
      const n = t.map((z) => flip(u, v, z));
      const m = mid(n);
      if (abs(m) > 0.985) continue;
      const key = `${Math.round(m.x * 400)},${Math.round(m.y * 400)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(n);
    }
  }
  return out;
}
/** A regular tiling of the Poincaré disc that can be moved about. */
export function HyperbolicTiling() {
  const [k, setK] = useState<Tiling>("p54");
  const [a, setA] = useState<C>(c(0.25, 0.15));
  const [p, q] = TILINGS[k];
  const all = useMemo(() => tiles(p, q, 420), [p, q]);
  // the h-translation that carries 0 to a
  const go = (z: C) => over(plus(z, a), plus(c(1), times(conj(a), z)));
  const arcTo = (u: C, v: C) => { const v1 = halfTurn(u, v); return sample((t) => halfTurn(u, by(v1, t)), 0, 1, 6); };
  const area = (p - 2) * Math.PI - (2 * Math.PI * p) / q;
  return (
    <Viz label="a tiling of the hyperbolic plane">
      <Controls>
        <Choice label="tiles, tiles at a corner" options={(Object.keys(TILINGS) as Tiling[]).map((v) => ({ value: v, label: `${TILINGS[v][0]}, ${TILINGS[v][1]}` }))} value={k} onChange={setK} />
      </Controls>
      <Stage xmin={-1.1} xmax={1.1} ymin={-1.05} ymax={1.05} width={500} label="The disc filled with congruent polygons" grid={false}>
        {(s) => (
          <>
            {all.map((t, j) => { const w = t.map(go); return <Curve key={j} pts={w.flatMap((z, i) => arcTo(z, w[(i + 1) % p]))} s={s} closed fill={j === 0 ? "currentColor" : "none"} cls={j === 0 ? "tone-c" : "tone-a"} width={j === 0 ? 2.5 : 0.9} />; })}
            <Circ c={c(0)} r={1} s={s} width={2.5} />
            <Handle p={a} s={s} name="centre" onMove={(z) => setA(abs(z) > 0.9 ? by(z, 0.9 / abs(z)) : z)} />
          </>
        )}
      </Stage>
      <Readout>
        Regular {p}-gons, {q} at each corner, so every angle is {fmt(360 / q, 1)}°. The area of each tile is {p - 2}π − {p}·2π/{q} = {fmt(area, 3)}. The red tile has been moved from the middle by the h-distance {fmt(Math.log((1 + abs(a)) / (1 - abs(a))), 2)}. It has the same shape and size as all the others.
      </Readout>
    </Viz>
  );
}
