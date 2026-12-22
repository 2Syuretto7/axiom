"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Blitzstein and Hwang, Example 4.3.11: collecting n kinds of toy. The wait for the next new kind is geometric, and gets longer and longer. */
export function CouponCollector() {
  const [n, setN] = useState(10);
  const [seed, setSeed] = useState(1);
  const u = rng(seed);
  const run = () => {
    const seen = new Set<number>();
    const waits: number[] = [];
    let w = 0;
    while (seen.size < n) {
      w++;
      const k = Math.floor(u() * n);
      if (!seen.has(k)) {
        seen.add(k);
        waits.push(w);
        w = 0;
      }
    }
    return waits;
  };
  const first = run();
  let sum = 0;
  for (let i = 0; i < 400; i++) sum += run().reduce((a, b) => a + b, 0);
  const expected = Array.from({ length: n }, (_, j) => n / (n - j));
  const total = expected.reduce((a, b) => a + b, 0);
  return (
    <Viz label="collecting a full set">
      <Controls>
        <Stepper label="kinds of toy" value={n} min={2} max={30} onChange={setN} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          collect again
        </button>
      </Controls>
      <Bars bars={first.map((h, j) => ({ x: j + 1, h, h2: expected[j] }))} label="Packets bought to get each new kind of toy" />
      <Readout>
        Bars: packets needed for the 1st, 2nd, …, {n}th new kind in this collection, {first.reduce((a, b) => a + b, 0)} in all. Dots: the expected waits n/(n − j + 1), whose sum is {total.toFixed(2)}. Over 400 more simulated collections the average total was {(sum / 400).toFixed(2)}. The last toy alone takes {n} packets on average.
      </Readout>
    </Viz>
  );
}
