"use client";

import { useState } from "react";
import { abs, Arrow, c, Pair, polar } from "./complex";
import { Circ, Dot, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";
import { primesTo, zetaC } from "./special";

/** The arrows p^(−it) for the first primes, and what happens to them when t is doubled. */
export function ThreeFourOne() {
  const [t, setT] = useState(4.5);
  const [e, setE] = useState(2);
  const sig = 1 + 2 ** -e;
  const P = primesTo(100);
  const mean = (u: number) => P.reduce((s, p) => s + Math.cos(u * Math.log(p)) / p, 0) / P.reduce((s, p) => s + 1 / p, 0);
  const z0 = zetaC(c(sig)).x;
  const z1 = abs(zetaC(c(sig, t)));
  const z2 = abs(zetaC(c(sig, 2 * t)));
  const dial = (u: number, label: string) => (
    <Stage xmin={-1.25} xmax={1.25} ymin={-1.25} ymax={1.25} width={270} label={label} grid={false} axes>
      {(s) => (
        <>
          <Circ c={c(0)} r={1} s={s} width={1} />
          {P.slice().reverse().map((p) => <Arrow key={p} a={c(0)} b={polar(1, -u * Math.log(p))} s={s} cls={Math.cos(u * Math.log(p)) < 0 ? "tone-c" : "tone-a"} width={0.8 + 5 / p} opacity={0.25 + 1.2 / Math.sqrt(p)} />)}
          <Dot p={c(mean(u))} s={s} name="mean" offset={{ x: 0, y: 20 }} />
        </>
      )}
    </Stage>
  );
  return (
    <Viz label="can all primes point left?">
      <Controls>
        <Stepper label="t" value={t} min={0} max={30} step={0.1} onChange={setT} format={(x) => x.toFixed(1)} />
        <Stepper label="real part of s" value={e} min={0} max={6} onChange={setE} format={(x) => fmt(1 + 2 ** -x, 3)} />
      </Controls>
      <Pair names={["directions of p⁻ⁱᵗ for the primes below 100", "the same with 2t: all angles doubled"]} left={dial(t, "Directions of the primes")} right={dial(2 * t, "Directions of the primes for doubled t")} />
      <Readout>
        Thick arrows are small primes, which weigh most. Weighted mean of the cosines: {fmt(mean(t), 2)} on the left, {fmt(mean(2 * t), 2)} on the right. If the left one is near −1, the right one must be near +1. ζ(σ)³ · |ζ(σ + it)|⁴ · |ζ(σ + 2it)| = {fmt(z0, 2)}³ · {fmt(z1, 3)}⁴ · {fmt(z2, 3)} = {fmt(z0 ** 3 * z1 ** 4 * z2, 2)}, never below 1.
      </Readout>
    </Viz>
  );
}
