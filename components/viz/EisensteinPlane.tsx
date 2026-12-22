"use client";

import { useState } from "react";
import { abs, by, type C, c, Curve, exp, inv, ipow, minus, over, Paint, plus, polar, sample, shade, show, times } from "./complex";
import { Dot, Handle, Seg, Stage } from "./geo";
import { Choice, Controls, Readout, Viz } from "./parts";

const FACTOR: Record<string, [power: number, factor: number]> = { four: [4, 240], six: [6, -504], eight: [8, 480] };
/** E_k(τ) divided by its value 2ζ(k) at infinity, from the series in e^(2πiτ). */
function series(k: string, tau: C): C {
  const [p, f] = FACTOR[k];
  const q = exp(times(c(0, 2 * Math.PI), tau));
  const size = abs(q);
  let w = c(1);
  let sum = c(0);
  for (let n = 1; n < 60 && size ** n * n ** p > 1e-9; n++) {
    w = times(w, q);
    sum = plus(sum, by(over(w, minus(c(1), w)), n ** (p - 1)));
  }
  return plus(c(1), by(sum, f));
}
/** An Eisenstein series on the upper half-plane, with the values at τ and −1/τ. */
export function EisensteinPlane() {
  const [k, setK] = useState("four");
  const [tau, setTau] = useState<C>(c(0.3, 1.2));
  const p = FACTOR[k][0];
  const other = by(inv(tau), -1);
  const a = series(k, tau);
  const b = series(k, other);
  return (
    <Viz label="an Eisenstein series on the half-plane">
      <Controls><Choice label="weight" options={[{ value: "four", label: "k = 4" }, { value: "six", label: "k = 6" }, { value: "eight", label: "k = 8" }]} value={k} onChange={setK} /></Controls>
      <Stage xmin={-1.25} xmax={1.25} ymin={0.25} ymax={1.85} width={600} label="Upper half-plane coloured by the argument of the series">
        {(s) => (
          <>
            <Paint s={s} at={(z) => shade(series(k, z))} n={280} opacity={0.6} />
            <Curve pts={sample((t) => polar(1, t), Math.PI * 0.09, Math.PI * 0.91, 90)} s={s} width={1} dash="4 4" />
            {[-0.5, 0.5].map((x) => <Seg key={x} a={c(x, 0.25)} b={c(x, 1.85)} s={s} width={1} dash="4 4" />)}
            <Dot p={c(0, 1)} s={s} name="i" />
            <Dot p={polar(1, (2 * Math.PI) / 3)} s={s} name="ρ" offset={{ x: -14, y: -6 }} />
            <Dot p={other} s={s} name="−1/τ" offset={{ x: 0, y: 20 }} />
            <Handle p={tau} s={s} name="τ" onMove={setTau} constrain={(q) => c(Math.max(-1.1, Math.min(1.1, q.x)), Math.max(0.45, Math.min(1.75, q.y)))} />
          </>
        )}
      </Stage>
      <Readout>Divided by the value 2ζ({p}) at infinity: at τ = {show(tau)} the series is {show(a)}, at −1/τ it is {show(b)}. And τ{["⁴", "⁶", "⁸"][(p - 4) / 2]} times the first is {show(times(ipow(tau, p), a))}. Where all colours meet there is a zero: {p === 6 ? "at i and the points congruent to it" : p === 4 ? "at ρ = e^(2πi/3) and the points congruent to it" : "a double zero at ρ = e^(2πi/3), since E₈ is a multiple of E₄²"}.</Readout>
    </Viz>
  );
}
