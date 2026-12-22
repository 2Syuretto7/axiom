"use client";

import { useState } from "react";
import { deriv, factorSmall, gcdP, isPrime, red, show, showFactors, type P } from "./gfp";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { polyString } from "./poly";

const POLYS: Record<string, { f: number[]; disc: string }> = {
  a: { f: [-1, -1, 0, 1], disc: "−23" },
  b: { f: [-2, 0, 0, 1], disc: "−108 = −2² · 3³" },
  c: { f: [1, 0, 0, 0, 1], disc: "256 = 2⁸" },
  d: { f: [5, -5, 0, 0, 1], disc: "15125 = 5³ · 11²" },
};
const primes = Array.from({ length: 40 }, (_, i) => i).filter((n) => n > 1 && isPrime(n));

/** Dummit and Foote 13.5: a polynomial has a repeated root exactly when it has a common factor with its derivative. Reduce an integer polynomial modulo one prime after another. */
export function RepeatedRoots() {
  const [k, setK] = useState("a");
  const [i, setI] = useState(8);
  const p = primes[i];
  const f: P = red(POLYS[k].f, p);
  const d = deriv(f, p);
  const g = d.length ? gcdP(f, d, p) : f;
  const bad = g.length > 1;
  return (
    <Viz label="repeated roots modulo p">
      <Controls>
        <Choice<string> label="Polynomial" value={k} onChange={setK} options={Object.keys(POLYS).map((value) => ({ value, label: polyString(POLYS[value].f) }))} />
      </Controls>
      <Controls>
        <Stepper label="prime p" value={i} min={0} max={primes.length - 1} onChange={setI} format={(v) => String(primes[v])} />
      </Controls>
      <p className="mono-line" style={{ textAlign: "center" }}>
        f = {showFactors(factorSmall(f, p))}
      </p>
      <p className="mono-line" style={{ textAlign: "center" }}>
        f′ = {d.length ? show(d) : "0"}
      </p>
      <p className="mono-line" style={{ textAlign: "center", color: bad ? "var(--error)" : undefined }}>
        gcd(f, f′) = {show(g)}
      </p>
      <Readout>
        {bad
          ? `Modulo ${p} the polynomial and its derivative have a common factor, and f has a repeated root.`
          : `Modulo ${p} the greatest common divisor is 1, so all roots of f in a splitting field are different.`}{" "}
        Repeated roots appear only for the primes that divide the discriminant, {POLYS[k].disc}.
      </Readout>
    </Viz>
  );
}
