"use client";

import { useState } from "react";
import { Label, Poly, type Pt, Stage, Trace } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const COLS = 6;
const ROWS = 4;
/** Which country a brick lies in. */
const inU = (i: number, j: number) => [[1, 1, 0, 0, 1, 1], [1, 0, 0, 1, 1, 0], [1, 1, 0, 0, 1, 1], [0, 1, 1, 0, 0, 1]][j][i] === 1;
/** A homotopy is carried out brick by brick. */
export function BrickByBrick() {
  const [k, setK] = useState(8);
  const row = Math.min(ROWS - 1, Math.floor(k / COLS));
  const done = k - row * COLS;
  const W = 1.1;
  const pts: Pt[] = [{ x: 0, y: row + (done > 0 ? 1 : 0) }];
  if (done > 0) pts.push({ x: W * done, y: row + 1 });
  if (done > 0 && done < COLS) pts.push({ x: W * done, y: row });
  if (done < COLS) pts.push({ x: W * COLS, y: row });
  const last = k > 0 ? { i: (k - 1) % COLS, j: Math.floor((k - 1) / COLS) } : null;
  return (
    <Viz label="a homotopy in small steps">
      <Controls><Stepper label="bricks passed" value={k} min={0} max={COLS * ROWS} onChange={setK} /></Controls>
      <Stage xmin={-0.7} xmax={7.4} ymin={-0.6} ymax={4.6} width={540} label="A square divided into bricks, and the path that climbs over them">
        {(s) => (
          <>
            {Array.from({ length: COLS * ROWS }, (_, m) => { const [i, j] = [m % COLS, Math.floor(m / COLS)]; const now = last?.i === i && last?.j === j; return <Poly key={m} pts={[{ x: W * i, y: j }, { x: W * (i + 1), y: j }, { x: W * (i + 1), y: j + 1 }, { x: W * i, y: j + 1 }]} s={s} cls={inU(i, j) ? "tone-a" : "tone-c"} fill="currentColor" opacity={now ? 0.5 : m < k ? 0.12 : 0.24} width={1} />; })}
            {Array.from({ length: COLS * ROWS }, (_, m) => <Label key={m} p={{ x: W * ((m % COLS) + 0.5), y: Math.floor(m / COLS) + 0.44 }} s={s}>{inU(m % COLS, Math.floor(m / COLS)) ? "U" : "V"}</Label>)}
            <Trace pts={pts} s={s} width={5} />
            <Label p={{ x: 3.3, y: -0.35 }} s={s}>f</Label>
            <Label p={{ x: 3.3, y: 4.2 }} s={s}>g</Label>
            <Label p={{ x: -0.35, y: 2 }} s={s}>x₀</Label>
            <Label p={{ x: 6.95, y: 2 }} s={s}>x₀</Label>
          </>
        )}
      </Stage>
      <Readout>{k === 0 ? "The path runs along the lower edge: it is f. Send it over the first brick." : k === COLS * ROWS ? "The path has arrived at g. At every step the value τ stayed the same, so τ(f) = τ(g)." : `The last brick lies in ${last && inU(last.i, last.j) ? "U" : "V"}. Inside this brick the way "bottom, right side" was replaced by "left side, top", and this uses only a relation of π₁(${last && inU(last.i, last.j) ? "U" : "V"}).`}</Readout>
    </Viz>
  );
}
