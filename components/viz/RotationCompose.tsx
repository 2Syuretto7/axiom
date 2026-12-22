"use client";

import { useState } from "react";
import { abs, type C, c, minus, over, plus, polar, show, times } from "./complex";
import { Dot, FullLine, Handle, Poly, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

const FLAG = [c(0, 0), c(0, 1.6), c(0.9, 1.6), c(0.9, 1.2), c(0.3, 1.2), c(0.3, 0)];
const turn = (z: C, m: C, t: number) => plus(m, times(polar(1, t), minus(z, m)));

/** A rotation about a and then a rotation about b: again a rotation, about a centre found with two lines. */
export function RotationCompose() {
  const [a, setA] = useState<C>(c(-1.5, 0));
  const [b, setB] = useState<C>(c(1.5, 0));
  const [al, setAl] = useState(60);
  const [be, setBe] = useState(90);
  const A = (al * Math.PI) / 180;
  const B = (be * Math.PI) / 180;
  const f = (z: C) => turn(turn(z, a, A), b, B);
  const k = f(c(0));
  const e = polar(1, A + B);
  const shift = abs(minus(c(1), e)) < 1e-6;
  const m = shift ? c(0) : over(k, minus(c(1), e));
  const flag = FLAG.map((z) => plus(z, c(-2, 0.3)));
  return (
    <Viz label="two rotations, one after the other">
      <Controls>
        <Stepper label="angle about a" value={al} min={-180} max={180} step={15} onChange={setAl} format={(n) => `${n}°`.replace("-", "−")} />
        <Stepper label="angle about b" value={be} min={-180} max={180} step={15} onChange={setBe} format={(n) => `${n}°`.replace("-", "−")} />
      </Controls>
      <Stage xmin={-6} xmax={6} ymin={-5.5} ymax={3.5} grid label="A flag, turned about a and then about b">
        {(s) => (
          <>
            <Poly pts={flag} s={s} fill="currentColor" opacity={0.15} />
            <Poly pts={flag.map((z) => turn(z, a, A))} s={s} cls="tone-a" fill="currentColor" opacity={0.15} />
            <Poly pts={flag.map(f)} s={s} cls="tone-b" fill="currentColor" opacity={0.3} />
            <FullLine a={a} b={b} s={s} dash="4 4" width={1} />
            <FullLine a={a} b={plus(a, times(minus(b, a), polar(1, -A / 2)))} s={s} cls="tone-a" width={1.2} />
            <FullLine a={b} b={plus(b, times(minus(b, a), polar(1, B / 2)))} s={s} cls="tone-c" width={1.2} />
            {shift ? null : <Dot p={m} s={s} name="c" cls="tone-b" />}
            <Handle p={a} s={s} name="a" onMove={setA} />
            <Handle p={b} s={s} name="b" onMove={setB} />
          </>
        )}
      </Stage>
      <Readout>
        {shift
          ? "The angles add to a multiple of 360°. The two lines are parallel, there is no centre, and the result is a translation."
          : `The result (green flag) is a rotation by ${al + be}° about c = ${show(m)}, where the line at half the first angle meets the line at half the second.`}
      </Readout>
    </Viz>
  );
}
