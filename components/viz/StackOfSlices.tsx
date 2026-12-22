"use client";

import { useState } from "react";
import { Label, type Pt, Seg, Stage, Trace } from "./geo";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

const T = 2 * Math.PI;
/** The preimage of an arc of the circle under the spiral or an n-fold covering. */
export function StackOfSlices() {
  const [kind, setKind] = useState("0");
  const [m, setM] = useState(3);
  const [len, setLen] = useState(3);
  const n = Number(kind);
  const lo = (m - len / 2) / 16;
  const hi = (m + len / 2) / 16;
  const base = (u: number): Pt => ({ x: 2 * Math.cos(T * u), y: -1.9 + 0.55 * Math.sin(T * u) });
  const over = (u: number): Pt => {
    if (n === 0) return { x: 2 * Math.cos(T * u), y: 0.95 * u + 0.55 * Math.sin(T * u) };
    const r = 2 * (1 + (n > 1 ? 0.16 * Math.sin((T * u) / n) : 0));
    return { x: r * Math.cos(T * u), y: 1.5 + 0.55 * Math.sin(T * u) + (n > 1 ? 0.75 * Math.cos((T * u) / n) : 0) };
  };
  const line = (f: (u: number) => Pt, a: number, b: number, k = 80) => Array.from({ length: k + 1 }, (_, i) => f(a + ((b - a) * i) / k));
  const slices = n === 0 ? [0, 1, 2, 3] : Array.from({ length: n }, (_, i) => i);
  const full = len === 16;
  return (
    <Viz label="slices over an arc">
      <Controls>
        <Choice label="covering" options={[{ value: "0", label: "spiral over the circle" }, { value: "1", label: "z" }, { value: "2", label: "z²" }, { value: "3", label: "z³" }]} value={kind} onChange={setKind} />
        <Stepper label="middle of U" value={m} min={0} max={15} onChange={setM} />
        <Stepper label="length of U in sixteenths" value={len} min={1} max={16} onChange={setLen} />
      </Controls>
      <Stage xmin={-3} xmax={3} ymin={-2.8} ymax={4.6} width={430} label="A covering space above the circle, with the slices over an arc">
        {(s) => (
          <>
            <Trace pts={line(base, 0, 1)} s={s} width={1.4} />
            <Trace pts={line(over, n === 0 ? -0.25 : 0, n === 0 ? 4.1 : n, 400)} s={s} width={1.4} />
            <Trace pts={line(base, lo, hi)} s={s} width={5} />
            {slices.map((k) => <Trace key={k} pts={line(over, k + lo, k + hi)} s={s} cls={full ? "tone-a" : k % 2 ? "tone-c" : "tone-a"} width={5} />)}
            {!full && slices.map((k) => <Seg key={`v${k}`} a={over(k + m / 16)} b={base(m / 16)} s={s} width={1} dash="3 5" />)}
            <Label p={{ x: 2.6 * Math.cos((T * m) / 16), y: -1.9 + 0.8 * Math.sin((T * m) / 16) }} s={s}>U</Label>
          </>
        )}
      </Stage>
      <Readout>{full ? (n === 1 ? "U is the whole circle. Over it lies one copy of the circle, so for the identity even the whole circle is evenly covered." : `U is the whole circle. The pieces above have grown together to one ${n === 0 ? "endless spiral" : `curve that goes round ${n} times`}: the circle is not evenly covered.`) : `Over U lie ${n === 0 ? "infinitely many slices (four are drawn)" : n === 1 ? "one slice" : `${n} slices`}, each a copy of U.`}</Readout>
    </Viz>
  );
}
