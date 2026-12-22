"use client";

import { useState } from "react";
import { Handle, Label, type Pt, Seg, Stage, Trace } from "./geo";
import { Readout, Viz } from "./parts";

const clamp = (p: Pt): Pt => ({ x: Math.min(8, Math.max(0, p.x)), y: 0 });
/** Points of an interval turned into the functions x -> |x - a| - |x|. (The interval is drawn at double length.) */
export function DistanceFunctions() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2.6);
  const phi = (c: number) => (x: number) => Math.abs(x - c) - x;
  const graph = (c: number): Pt[] => [0, c, 4].map((x) => ({ x: 2 * x, y: phi(c)(x) }));
  const gap = Math.abs(a - b);
  const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  const mark = lo > 0.2 ? lo / 2 : (hi + 4) / 2;
  const between = (x: number) => [{ x: 2 * x, y: phi(a)(x) }, { x: 2 * x, y: phi(b)(x) }];
  return (
    <Viz label="points become functions">
      <Stage xmin={-0.7} xmax={8.6} ymin={-4.2} ymax={4.2} width={540} label="The functions belonging to the points a and b of the interval from 0 to 4">
        {(s) => (
          <>
            <Seg a={{ x: 0, y: 0 }} b={{ x: 8, y: 0 }} s={s} width={1.5} />
            {[0, 1, 2, 3, 4].map((x) => <Seg key={x} a={{ x: 2 * x, y: -0.1 }} b={{ x: 2 * x, y: 0.1 }} s={s} width={1.5} />)}
            {[0, 4].map((x) => <Label key={x} p={{ x: 2 * x + (x ? 0.35 : -0.35), y: -0.1 }} s={s}>{x}</Label>)}
            {[lo, hi].map((x, i) => <Seg key={i} a={between(x)[0]} b={between(x)[1]} s={s} width={1.5} dash="4 4" />)}
            <Seg a={between(mark)[0]} b={between(mark)[1]} s={s} width={3} />
            <Trace pts={graph(a)} s={s} cls="tone-a" width={2.8} />
            <Trace pts={graph(b)} s={s} cls="tone-c" width={2.8} />
            <Label p={{ x: 7.6, y: -a + 0.3 }} s={s} cls="tone-a">φ for a</Label>
            <Label p={{ x: 6.9, y: -b - 0.45 }} s={s} cls="tone-c">φ for b</Label>
            <Handle p={{ x: 2 * a, y: 0 }} s={s} name="a" onMove={(p) => setA(clamp(p).x / 2)} constrain={clamp} />
            <Handle p={{ x: 2 * b, y: 0 }} s={s} name="b" onMove={(p) => setB(clamp(p).x / 2)} constrain={clamp} />
          </>
        )}
      </Stage>
      <Readout>{`|a − b| = ${gap.toFixed(2)}. The largest vertical distance of the two graphs is ${gap.toFixed(2)} too; the thick segment shows it at one place outside the interval between a and b.`}</Readout>
    </Viz>
  );
}
