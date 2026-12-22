"use client";

import { useState } from "react";
import { abs, Arrow, by, type C, c, Curve, ipow, Paint, Pair, plus, polar, sample, shade, times } from "./complex";
import { Dot, Seg, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Near a zero or pole of order m the values turn m times while z turns once. */
export function PoleOrder() {
  const [m, setM] = useState(-2);
  const [t, setT] = useState(40);
  const [r, setR] = useState(0.8);
  const f = (z: C) => times(ipow(z, m), plus(c(1), by(z, 0.3)));
  const a = (t / 360) * 2 * Math.PI;
  const z = polar(r, a);
  const w = f(z);
  const R = Math.max(1.2, 1.35 * Math.max(...sample((u) => polar(r, u), 0, 6.28, 60).map((q) => abs(f(q)))));
  return (
    <Viz label="turning near a zero or a pole">
      <Controls>
        <Stepper label="order m" value={m} min={-4} max={4} onChange={setM} format={(v) => String(v).replace("-", "−")} />
        <Stepper label="angle of z" value={t} min={0} max={360} step={10} onChange={setT} format={(v) => `${v}°`} />
        <Stepper label="radius" value={r} min={0.4} max={1.2} step={0.1} onChange={setR} format={(v) => v.toFixed(1)} />
      </Controls>
      <Pair
        left={
          <Stage xmin={-1.5} xmax={1.5} ymin={-1.5} ymax={1.5} width={360} label="Argument and modulus of f shown by colour">
            {(s) => (
              <>
                <Paint s={s} at={(q) => shade(f(q))} />
                <Curve pts={sample((u) => polar(r, u), 0, a, 120)} s={s} width={3} />
                <Dot p={z} s={s} name="z" />
              </>
            )}
          </Stage>
        }
        right={
          <Stage xmin={-R} xmax={R} ymin={-R} ymax={R} width={360} label="The value w = f(z)" >
            {(s) => (
              <>
                <Seg a={c(-R)} b={c(R)} s={s} width={0.7} />
                <Seg a={c(0, -R)} b={c(0, R)} s={s} width={0.7} />
                <Curve pts={sample((u) => f(polar(r, u)), 0, a, 400)} s={s} cls="tone-a" width={2.4} />
                <Arrow a={c(0)} b={w} s={s} cls="tone-c" />
                <Dot p={w} s={s} name="w" cls="tone-c" />
              </>
            )}
          </Stage>
        }
      />
      <Readout>
        f(z) = z{String(m).replace("-", "⁻").replace(/\d/, (d) => "⁰¹²³⁴"[+d])} · (1 + 0.3z), |f(z)| = {abs(w).toFixed(2)}. {m > 0 ? `A zero of order ${m}: for one turn of z, w turns ${m} times counterclockwise.` : m < 0 ? `A pole of order ${-m}: for one turn of z, w turns ${-m} times clockwise. Make the circle smaller, and w runs away.` : "Neither a zero nor a pole: w stays near f(0) = 1."} Count the rounds of the colours on the left.
      </Readout>
    </Viz>
  );
}
