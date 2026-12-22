"use client";

import { useMemo, useState } from "react";
import { Poly, type Pt, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

type Iv = [number, number];
const even = (n: number): Iv[] => (n === 0 ? [[0, 1]] : even(n - 1).flatMap(([a, b]): Iv[] => [[a, a + (b - a) / 3], [b - (b - a) / 3, b]]));
const wild = (n: number): Iv[] => (n === 0 ? [[0, 1]] : wild(n - 1).flatMap(([a, b], i): Iv[] => {
  const u = 0.2 + 0.35 * Math.abs(Math.sin(5 * i + 3 * n));
  const w = 0.2 + 0.3 * Math.abs(Math.cos(7 * i + 2 * n));
  return [[a, a + u * (b - a)], [a + Math.min(0.95, u + w) * (b - a), b]];
}));
/** Two Cantor sets, matched piece by piece. */
export function MatchCantor() {
  const [n, setN] = useState(2);
  const [k, setK] = useState(1);
  const [A, B] = [even(n), wild(n)];
  const pick = Math.min(k, A.length);
  const depth = 7;
  const [dA, dB] = useMemo(() => [even(depth), wild(depth)], []);
  const quad = (i: number): Pt[] => [{ x: A[i][0], y: 0.8 }, { x: A[i][1], y: 0.8 }, { x: B[i][1], y: 0.2 }, { x: B[i][0], y: 0.2 }];
  return (
    <Viz label="matching two Cantor sets">
      <Controls>
        <Stepper label="step n" value={n} min={0} max={5} onChange={(v) => { setN(v); setK(1); }} />
        <Stepper label="piece" value={pick} min={1} max={A.length} onChange={setK} />
      </Controls>
      <Stage xmin={-0.03} xmax={1.03} ymin={0} ymax={1} width={600} label="The ordinary Cantor set above and a crooked one below">
        {(s) => (
          <>
            {A.map((_, i) => <Poly key={i} pts={quad(i)} s={s} cls={i === pick - 1 ? "tone-c" : "tone-a"} fill="currentColor" opacity={i === pick - 1 ? 0.45 : i % 2 ? 0.1 : 0.2} width={0.8} />)}
            {dA.map(([a, b], i) => <Seg key={`a${i}`} a={{ x: a, y: 0.86 }} b={{ x: Math.max(b, a + 0.0015), y: 0.86 }} s={s} width={9} />)}
            {dB.map(([a, b], i) => <Seg key={`b${i}`} a={{ x: a, y: 0.14 }} b={{ x: Math.max(b, a + 0.0015), y: 0.14 }} s={s} width={9} />)}
          </>
        )}
      </Stage>
      <Readout>{`Step ${n}: ${A.length} piece${A.length > 1 ? "s" : ""} above, matched in order with as many below. A point of the red piece above goes to some point of the red piece below. The longest piece below has the length ${Math.max(...B.map(([a, b]) => b - a)).toFixed(3)}; this is the greatest error that is still possible.`}</Readout>
    </Viz>
  );
}
