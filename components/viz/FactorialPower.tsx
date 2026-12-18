"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const AS = [1, 2, 2.5, 2.7, Math.E, 2.8, 3];
const label = (a: number) => (a === Math.E ? "e" : String(a));
const N = 60;

/** Σ aⁿ n!/nⁿ: the ratio of consecutive terms tends to a/e, so the series converges for a < e and diverges for a > e; at a = e the ratio test is silent and the terms grow like √(2πn). */
export function FactorialPower() {
  const [i, setI] = useState(2);
  const a = AS[i];
  // log of the nth term, to avoid overflow.
  const logTerm = (n: number) => {
    let s = n * Math.log(a) - n * Math.log(n);
    for (let k = 2; k <= n; k++) s += Math.log(k);
    return s;
  };
  const terms = Array.from({ length: N }, (_, k) => Math.exp(logTerm(k + 1)));
  const partial = terms.reduce((acc, t) => acc + t, 0);
  const ratio = terms[N - 1] / terms[N - 2];
  const ymax = Math.max(1.2, Math.min(25, Math.max(...terms) * 1.1));
  return (
    <Viz label="The ratio test on aⁿ n!/nⁿ">
      <Controls>
        <Stepper label="a" value={i} min={0} max={AS.length - 1} onChange={setI} format={(j) => label(AS[j])} />
      </Controls>
      <Plot xmin={0} xmax={N + 1} ymin={-0.05 * ymax} ymax={ymax} width={480} height={240} label={`The first ${N} terms of the series with a = ${label(a)}.`}>
        {(s) => (
          <>
            {terms.map((t, k) => (
              <line key={k} x1={s.x(k + 1)} x2={s.x(k + 1)} y1={s.y(0)} y2={s.y(Math.min(t, ymax))} stroke={a < Math.E ? "var(--success)" : a > Math.E ? "var(--error)" : "var(--link)"} strokeWidth={3} />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        ratio a₆₀/a₅₉ = {fmt(ratio, 5)} · limit a/e = {fmt(a / Math.E, 5)} · term a₆₀ = {terms[N - 1] < 1e-3 || terms[N - 1] > 1e5 ? terms[N - 1].toExponential(3) : fmt(terms[N - 1], 4)} · sum of 60 terms = {partial > 1e6 ? partial.toExponential(3) : fmt(partial, 4)}
      </p>
      <Readout>
        {a < Math.E
          ? `The ratio of consecutive terms is a(1 + 1/n)⁻ⁿ, which tends to a/e = ${fmt(a / Math.E, 4)} < 1, so the series converges by the ratio test.`
          : a > Math.E
            ? `The ratio tends to a/e = ${fmt(a / Math.E, 4)} > 1: the terms eventually grow, and the series diverges.`
            : "At a = e the ratio tends to 1 and the ratio test says nothing. Since (1 + 1/n)ⁿ < e, the ratios are all above 1, so the terms increase and cannot tend to 0: the series diverges. (By Stirling's formula the terms grow like √(2πn).)"}
      </Readout>
    </Viz>
  );
}
