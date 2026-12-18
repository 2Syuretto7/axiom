"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const TARGETS = [-1, 0, 0.5, Math.LN2, 1, 1.5, 2];
const tname = (t: number) => (t === Math.LN2 ? "log 2" : String(t));
const N = 400;

/** Riemann's theorem: the alternating harmonic series can be rearranged to add up to any number, by taking positive terms until the sum passes the target, then negative terms until it falls below, and so on. */
export function RearrangeTarget() {
  const [i, setI] = useState(4);
  const target = TARGETS[i];
  let p = 1; // next odd denominator: positive terms 1, 1/3, 1/5, ...
  let q = 2; // next even denominator: negative terms −1/2, −1/4, ...
  let s = 0;
  const sums: number[] = [];
  let pos = 0;
  for (let k = 0; k < N; k++) {
    if (s <= target) {
      s += 1 / p;
      p += 2;
      pos++;
    } else {
      s -= 1 / q;
      q += 2;
    }
    sums.push(s);
  }
  return (
    <Viz label="Rearranging 1 − 1/2 + 1/3 − 1/4 + ⋯">
      <Controls>
        <Stepper label="target" value={i} min={0} max={TARGETS.length - 1} onChange={setI} format={(j) => tname(TARGETS[j])} />
      </Controls>
      <Plot xmin={0} xmax={N} ymin={-1.6} ymax={2.6} width={480} height={240} label={`Partial sums of a rearrangement of the alternating harmonic series aimed at ${tname(target)}, over ${N} terms.`}>
        {(sc) => (
          <>
            <line x1={sc.x(0)} x2={sc.x(N)} y1={sc.y(target)} y2={sc.y(target)} stroke="var(--success)" strokeDasharray="5 4" />
            <path d={sums.map((v, k) => `${k ? "L" : "M"} ${sc.x(k + 1).toFixed(2)} ${sc.y(v).toFixed(2)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        after {N} terms: sum = {fmt(s, 5)} · target {fmt(target, 5)} · positive terms used {pos}, negative {N - pos}
      </p>
      <Readout>
        {`Both the positive terms 1 + 1/3 + 1/5 + ⋯ and the negative terms 1/2 + 1/4 + ⋯ add up to infinity, so there is always enough of each to cross the target again; and since the terms tend to 0, each overshoot is smaller than the last term used. The same terms, in a different order, add up to ${tname(target)}. In the original order they give log 2.`}
      </Readout>
    </Viz>
  );
}
