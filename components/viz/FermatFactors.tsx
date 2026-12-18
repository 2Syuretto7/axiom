"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const FACTORS: Record<number, string[]> = {
  5: ["641", "6700417"],
  6: ["274177", "67280421310721"],
  7: ["59649589127497217", "5704689200685129054721"],
  8: ["1238926361552897", "93461639715357977769163558199606896584051237541638188580280321"],
  9: [
    "2424833",
    "7455602825647884208337395736200454918783366342657",
    "741640062627530801524787141901937474059940781097519023905821316144415759504705008092818711693940737",
  ],
};

function powmod(b: bigint, e: bigint, m: bigint) {
  let r = BigInt(1);
  let x = b % m;
  let k = e;
  const zero = BigInt(0);
  const two = BigInt(2);
  while (k > zero) {
    if (k % two === BigInt(1)) r = (r * x) % m;
    x = (x * x) % m;
    k /= two;
  }
  return r;
}

/** Fermat numbers F_n = 2^(2^n) + 1: Pépin's test decides primality, and every prime factor is k·2^(n+2) + 1. */
export function FermatFactors() {
  const [n, setN] = useState(5);
  const one = BigInt(1);
  const F = (one << (one << BigInt(n))) + one;
  const digits = F.toString().length;
  const pepin = n >= 1 ? powmod(BigInt(3), (F - one) / BigInt(2), F) : null;
  const prime = n <= 4;
  const fs = n < 2 ? [] : FACTORS[n] ?? (prime ? [F.toString()] : []);
  const step = one << BigInt(n + 2);
  const shown = digits > 60 ? `${F.toString().slice(0, 24)}…${F.toString().slice(-12)}` : F.toString();
  return (
    <Viz label="Fermat numbers and their factors">
      <Controls>
        <Stepper label="n" value={n} min={0} max={9} onChange={setN} />
      </Controls>
      <p className="mono-line" style={{ overflowWrap: "anywhere" }}>
        F_{n} = 2^{2 ** n} + 1 = {shown} ({digits} digits)
      </p>
      <p className="mono-line">
        Pépin: 3^((F−1)/2) mod F {pepin === null ? "(test needs n ≥ 1)" : pepin === F - one ? "= −1, so F is prime" : "≠ −1, so F is composite"}
      </p>
      {fs.map((f) => {
        const q = BigInt(f);
        const k = (q - one) / step;
        const kStr = k.toString();
        return (
          <p key={f} className="mono-line" style={{ overflowWrap: "anywhere" }}>
            {f.length > 40 ? `${f.slice(0, 20)}…${f.slice(-8)} (${f.length} digits)` : f} = {kStr.length > 30 ? `${kStr.slice(0, 12)}…` : kStr}·2^{n + 2} + 1
          </p>
        );
      })}
      <Readout>
        {prime
          ? `F_${n} is prime${n === 0 ? "" : ", as Pépin's test confirms"}. These five, 3, 5, 17, 257, 65537, are the only Fermat primes known.`
          : `F_${n} is composite. Each prime factor q has the form k·2^${n + 2} + 1 (Euler and Lucas), which is how Euler found 641 = 5·2^7 + 1 in F_5 after only a few trials. No Fermat prime beyond F_4 is known.`}
      </Readout>
    </Viz>
  );
}
