"use client";

import { useState } from "react";
import { sampled, Seg, Stage, Trace } from "./geo";
import { Controls, Readout, Viz } from "./parts";

const U0: [number, number][] = [[-0.5, 2.6], [1.6, 4.4], [3.5, 6.5]];
/** Shrink the members of a cover one after another and build a partition of unity. */
export function ShrinkCover() {
  const [k, setK] = useState(0);
  const V: [number, number][] = [[-0.5, 2.1], [2.0, 4.0], [3.8, 6.5]];
  const now = U0.map((u, i) => (i < k ? V[i] : u));
  const cur = Math.min(k, 2);
  const lo = Math.max(0, ...now.filter((_, i) => i < cur).map((v) => v[1]));
  const hi = Math.min(6, ...now.filter((_, i) => i > cur).map((v) => v[0]));
  const psi = (i: number, x: number) => { const [a, b] = V[i]; const [c, d] = [(a + U0[i][0]) / 2, (b + U0[i][1]) / 2]; return Math.max(0, Math.min(1, i === 0 ? 1 : (x - c) / (a - c), i === 2 ? 1 : (d - x) / (d - b))); };
  const phi = (i: number, x: number) => psi(i, x) / (psi(0, x) + psi(1, x) + psi(2, x));
  const tones = ["tone-a", "tone-c", ""];
  const names = ["first", "second", "third"];
  return (
    <Viz label="shrinking a cover">
      <Controls>
        <button type="button" className="choice-option" disabled={k >= 3} onClick={() => setK(k + 1)}>{k < 3 ? `shrink the ${names[k]} set` : "all sets are shrunk"}</button>
        <button type="button" className="choice-option" onClick={() => setK(0)}>begin again</button>
      </Controls>
      <Stage xmin={-0.2} xmax={6.2} ymin={-0.4} ymax={k === 3 ? 3.3 : 1.7} width={640} label="Three intervals that cover a segment">
        {(s) => (
          <>
            <Seg a={{ x: 0, y: 0 }} b={{ x: 6, y: 0 }} s={s} width={3} />
            {k < 3 && lo < hi && <Seg a={{ x: lo, y: 0 }} b={{ x: hi, y: 0 }} s={s} cls={tones[cur]} width={9} />}
            {now.map(([a, b], i) => (
              <g key={i}>
                <Seg a={{ x: Math.max(0, U0[i][0]), y: 0.35 + 0.4 * i }} b={{ x: Math.min(6, U0[i][1]), y: 0.35 + 0.4 * i }} s={s} cls={tones[i]} width={1.5} dash="4 4" />
                <Seg a={{ x: Math.max(0, a), y: 0.35 + 0.4 * i }} b={{ x: Math.min(6, b), y: 0.35 + 0.4 * i }} s={s} cls={tones[i]} width={6} />
              </g>
            ))}
            {k === 3 && [0, 1, 2].map((i) => <Trace key={i} pts={sampled((x) => 1.9 + 1.1 * phi(i, x), 0, 6, 240)} s={s} cls={tones[i]} width={2.5} />)}
            {k === 3 && <Seg a={{ x: 0, y: 1.9 }} b={{ x: 6, y: 1.9 }} s={s} width={1} />}
          </>
        )}
      </Stage>
      <Readout>{k < 3
        ? `The thick part of the segment, from ${lo.toFixed(1)} to ${hi.toFixed(1)}, is covered by no other set. The ${names[k]} set must keep this closed piece. Normality gives an open set between it and the old one.`
        : "All three sets are shrunk, and they still cover the segment. Above: the weights of a partition of unity. Each one is 0 before its interval ends, and at every point they add up to 1."}</Readout>
    </Viz>
  );
}
