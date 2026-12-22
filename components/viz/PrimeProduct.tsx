"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29];
const ZETA: Record<string, number> = { "2": Math.PI ** 2 / 6, "3": 1.2020569031595942, "4": Math.PI ** 4 / 90 };

/** Concrete Mathematics section 7.7: the product of 1/(1 − p^(−z)) over the first few primes is the sum of 1/n^z over the integers built from those primes alone. */
export function PrimeProduct() {
  const [k, setK] = useState(2);
  const [z, setZ] = useState("2");
  const used = PRIMES.slice(0, k);
  const smooth = (n: number) => {
    let m = n;
    for (const p of used) while (m % p === 0) m /= p;
    return m === 1;
  };
  const product = used.reduce((s, p) => s / (1 - Math.pow(p, -Number(z))), 1);
  const cells = Array.from({ length: 60 }, (_, i) => i + 1);
  const missing = PRIMES[k];
  return (
    <Viz label="Euler’s product, one prime at a time">
      <Controls>
        <Stepper label="primes used" value={k} min={0} max={9} onChange={setK} />
        <Choice label="z" options={["2", "3", "4"].map((v) => ({ value: v, label: `z = ${v}` }))} value={z} onChange={setZ} />
      </Controls>
      <svg viewBox="0 0 480 170" role="img" aria-label={`The integers from 1 to 60, with those built only from the primes ${used.join(", ") || "none"} marked.`} style={{ width: "100%", maxWidth: 480 }}>
        {cells.map((n) => {
          const x = ((n - 1) % 15) * 32;
          const y = Math.floor((n - 1) / 15) * 42;
          const on = smooth(n);
          return (
            <g key={n}>
              <rect x={x + 2} y={y + 2} width={28} height={36} fill={on ? "var(--link)" : "none"} fillOpacity={0.25} stroke="currentColor" strokeOpacity={on ? 0.9 : 0.25} strokeWidth={on ? 1.6 : 1} />
              <text x={x + 16} y={y + 25} textAnchor="middle" fontSize={13} fill="currentColor" opacity={on ? 1 : 0.5}>
                {n}
              </text>
            </g>
          );
        })}
      </svg>
      <Readout>
        {`${k === 0 ? "With no primes the product is empty, and equals 1: only n = 1 is collected." : `Primes used: ${used.join(", ")}. Multiplying out the ${k} geometric series gives 1/n^${z} once for every n built from these primes, the marked integers.`} The product is ${fmt(product, 5)}, against ζ(${z}) = ${fmt(ZETA[z], 5)}. The first integer still missing is ${missing}, the next prime.`}
      </Readout>
    </Viz>
  );
}
