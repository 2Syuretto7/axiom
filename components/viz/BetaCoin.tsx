"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { lgamma, rng } from "./prob";

const PRIOR = { flat: [1, 1], fair: [20, 20], bold: [0.5, 0.5], wrong: [2, 12] } as const;
type Kind = keyof typeof PRIOR;
const beta = (a: number, b: number) => (p: number) => Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + (a - 1) * Math.log(p) + (b - 1) * Math.log(1 - p));

/** Blitzstein and Hwang, section 8.3: a beta prior for an unknown probability of heads, updated by tossing. */
export function BetaCoin() {
  const [kind, setKind] = useState<Kind>("flat");
  const [truth, setTruth] = useState(7);
  const [n, setN] = useState(0);
  const u = rng(41);
  let h = 0;
  for (let i = 0; i < n; i++) if (u() < truth / 10) h++;
  const [a0, b0] = PRIOR[kind];
  const a = a0 + h;
  const b = b0 + n - h;
  const mean = a / (a + b);
  const f = beta(a, b);
  const peak = Math.max(...Array.from({ length: 197 }, (_, i) => f((i + 2) / 200)));
  const top = Math.min(30, Math.max(3, peak * 1.15));
  return (
    <Viz label="learning a probability">
      <Controls>
        <Choice
          label="prior"
          value={kind}
          onChange={setKind}
          options={[
            { value: "flat", label: "know nothing: Beta(1, 1)" },
            { value: "fair", label: "surely about fair: Beta(20, 20)" },
            { value: "bold", label: "Beta(½, ½)" },
            { value: "wrong", label: "expects tails: Beta(2, 12)" },
          ]}
        />
      </Controls>
      <Controls>
        <Stepper label="true probability of heads" value={truth} min={1} max={9} onChange={setTruth} format={(v) => (v / 10).toFixed(1)} />
        <button type="button" className="viz-button" onClick={() => setN(n + 1)}>
          toss once
        </button>
        <button type="button" className="viz-button" onClick={() => setN(Math.min(1000, n + 20))}>
          toss 20 times
        </button>
        <button type="button" className="viz-button" onClick={() => setN(0)}>
          start again
        </button>
      </Controls>
      <Chart x={[0, 1]} y={[0, top]} label="Density of the unknown probability, before and after the tosses" height={230}>
        {(s) => (
          <>
            <path d={curve(beta(a0, b0), 0.003, 0.997, s, 300, top)} fill="none" stroke="currentColor" opacity={0.5} strokeDasharray="5 4" />
            <path d={curve(f, 0.003, 0.997, s, 600, top)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <line x1={s.x(truth / 10)} x2={s.x(truth / 10)} y1={s.y(0)} y2={s.y(top)} stroke="var(--success)" strokeWidth={1.5} />
          </>
        )}
      </Chart>
      <Readout>
        {h} {h === 1 ? "head" : "heads"} in {n} {n === 1 ? "toss" : "tosses"}. The prior (dashed) has become Beta({a}, {b}), with mean {mean.toFixed(3)}, which is also the probability that the next toss is a head. Its standard deviation is {Math.sqrt((mean * (1 - mean)) / (a + b + 1)).toFixed(3)}. The green line is the truth.
      </Readout>
    </Viz>
  );
}
