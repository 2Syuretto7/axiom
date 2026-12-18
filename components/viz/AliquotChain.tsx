"use client";

import { useState } from "react";
import { Controls, NumberField, Readout, Viz } from "./parts";

function s(n: number) {
  if (n <= 1) return 0;
  let t = 1;
  for (let d = 2; d * d <= n; d++)
    if (n % d === 0) {
      t += d;
      if (d * d !== n) t += n / d;
    }
  return t;
}

const LIMIT = 1e9;

/** Iterate s(n) = σ(n) − n: perfect numbers are fixed points, amicable pairs are 2-cycles, sociable chains are longer cycles. */
export function AliquotChain() {
  const [n0, setN] = useState(220);
  const chain = [n0];
  let cycleAt = -1;
  let note = "";
  for (let step = 0; step < 40; step++) {
    const next = s(chain[chain.length - 1]);
    const seen = chain.indexOf(next);
    if (seen >= 0) {
      cycleAt = seen;
      chain.push(next);
      break;
    }
    chain.push(next);
    if (next === 0) break;
    if (next > LIMIT) {
      note = "the terms grow too large to follow here";
      break;
    }
  }
  const last = chain[chain.length - 1];
  const cycleLen = cycleAt >= 0 ? chain.length - 1 - cycleAt : 0;
  let verdict: string;
  if (last === 0) verdict = `The chain reaches 1 (a prime has s(p) = 1) and stops at 0.`;
  else if (cycleAt >= 0 && cycleLen === 1) verdict = `It settles on ${last}, a perfect number: s(${last}) = ${last}.`;
  else if (cycleAt >= 0 && cycleLen === 2) verdict = `It enters the amicable pair ${chain[cycleAt]}, ${chain[cycleAt + 1]}: each is the sum of the proper divisors of the other.`;
  else if (cycleAt >= 0) verdict = `It enters a sociable chain of length ${cycleLen}: ${chain.slice(cycleAt, chain.length - 1).join(" → ")}.`;
  else verdict = note ? `After ${chain.length - 1} steps ${note}.` : `No cycle within 40 steps.`;
  return (
    <Viz label="aliquot sequences">
      <Controls>
        <NumberField label="start" value={n0} min={2} max={99999999} onChange={setN} />
      </Controls>
      <p className="mono-line" style={{ overflowWrap: "anywhere" }}>
        {chain.map((v, i) => (
          <span key={i} className={cycleAt >= 0 && i >= cycleAt ? "hot" : undefined}>
            {i ? " → " : ""}
            {v}
          </span>
        ))}
      </p>
      <Readout>
        {`Each step replaces n by s(n) = σ(n) − n, the sum of its proper divisors. ${verdict} Try 6, 28, 1184, 12496 or 1264460; 276 is the smallest start whose fate is still unknown.`}
      </Readout>
    </Viz>
  );
}
