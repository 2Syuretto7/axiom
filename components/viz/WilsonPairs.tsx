"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

/** Pair each of 1, …, n − 1 with its inverse modulo n; for prime n only 1 and n − 1 are left alone, so (n − 1)! ≡ −1. */
export function WilsonPairs() {
  const [n, setN] = useState(13);
  const pairs: [number, number][] = [];
  const selfInverse: number[] = [];
  const noInverse: number[] = [];
  for (let a = 1; a < n; a++) {
    if (gcd(a, n) !== 1) {
      noInverse.push(a);
      continue;
    }
    let inv = 1;
    while ((a * inv) % n !== 1) inv++;
    if (inv === a) selfInverse.push(a);
    else if (a < inv) pairs.push([a, inv]);
  }
  let f = 1 % n;
  for (let a = 2; a < n; a++) f = (f * a) % n;
  const prime = noInverse.length === 0;
  return (
    <Viz label="Wilson's theorem by pairing">
      <Controls>
        <Stepper label="n" value={n} min={2} max={60} onChange={setN} />
      </Controls>
      <p className="mono-line">
        pairs a · a′ ≡ 1: {pairs.length ? pairs.map(([a, b]) => `${a}·${b}`).join("   ") : "none"}
      </p>
      <p className="mono-line">its own inverse: {selfInverse.join(", ") || "none"}</p>
      {noInverse.length ? <p className="mono-line">no inverse (share a factor with {n}): {noInverse.join(", ")}</p> : null}
      <p className="mono-line">
        ({n - 1})! mod {n} = {f}
        {f === n - 1 ? ` ≡ −1` : ""}
      </p>
      <Readout>
        {prime
          ? `${n} is prime. The pairs each contribute 1 to the product, the only numbers equal to their own inverse are 1 and ${n - 1}, and so (${n - 1})! ≡ 1 · ${n - 1} ≡ −1 (mod ${n}).`
          : `${n} is composite. The numbers ${noInverse.slice(0, 6).join(", ")}${noInverse.length > 6 ? ", …" : ""} have no inverse, ${f === 0 ? `and their presence in the product makes (${n - 1})! ≡ 0 (mod ${n})` : `and (${n - 1})! ≡ ${f}, not −1`}. This is the converse of Wilson's theorem: only primes give −1.${selfInverse.length > 2 ? ` Notice also that more than two numbers are their own inverses: x² ≡ 1 has more than two roots modulo a composite.` : ""}`}
      </Readout>
    </Viz>
  );
}
