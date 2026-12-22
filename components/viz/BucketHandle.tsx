"use client";

import { useMemo, useState } from "react";
import { Dot, type Pt, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const cantor = (n: number): number[] => (n === 0 ? [0, 1] : cantor(n - 1).flatMap((x) => [x / 3]).concat(cantor(n - 1).map((x) => (x + 2) / 3)));
const below = (x: number) => { let k = 1; while (x < 2 / 3 ** k - 1e-9) k++; return 5 / 3 ** k - x; };
const arc = (a: number, b: number, up: boolean): Pt[] => Array.from({ length: 41 }, (_, i) => { const t = (i * Math.PI) / 40; const [m, r] = [(a + b) / 2, (a - b) / 2]; return { x: m + r * Math.cos(t), y: (up ? 1 : -1) * Math.abs(r) * Math.sin(t) }; });
/** The bucket handle: semicircles over the Cantor set, and the curve that starts at 0. */
export function BucketHandle() {
  const [k, setK] = useState(5);
  const pts = useMemo(() => cantor(5), []);
  const ups = pts.filter((x) => x < 0.5);
  const downs = pts.filter((x) => x > 1e-6 && below(x) < x);
  const road: { pts: Pt[]; to: number }[] = [];
  let at = 0;
  for (let i = 0; i < k; i++) { const to = i % 2 === 0 ? 1 - at : below(at); road.push({ pts: arc(at, to, i % 2 === 0), to }); at = to; }
  return (
    <Viz label="Knaster's bucket handle">
      <Controls>
        <Stepper label="semicircles followed" value={k} min={0} max={60} onChange={setK} />
      </Controls>
      <Stage xmin={-0.04} xmax={1.04} ymin={-0.22} ymax={0.54} width={620} label="Semicircles above and below the points of the Cantor set">
        {(s) => (
          <>
            {ups.map((x) => <Trace key={`u${x}`} pts={arc(x, 1 - x, true)} s={s} width={0.7} />)}
            {downs.map((x) => <Trace key={`d${x}`} pts={arc(x, below(x), false)} s={s} width={0.7} />)}
            {road.map((r, i) => <Trace key={i} pts={r.pts} s={s} cls="tone-c" width={2.4} />)}
            <Dot p={{ x: 0, y: 0 }} s={s} name="0" cls="tone-c" />
            {k > 0 && <Dot p={{ x: at, y: 0 }} s={s} cls="tone-c" />}
          </>
        )}
      </Stage>
      <Readout>{`After ${k} semicircle${k === 1 ? "" : "s"} the curve is at the point ${at.toFixed(4)} of the Cantor set. It never comes back to a point it has passed, and it never ends.`}</Readout>
    </Viz>
  );
}
