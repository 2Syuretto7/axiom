"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { expDraw, rng } from "./prob";

/** Blitzstein and Hwang, section 5.6: arrivals with exponential gaps, the count in a window, and the inspection paradox. */
export function PoissonArrivals() {
  const [rate, setRate] = useState(2);
  const [from, setFrom] = useState(4);
  const [seed, setSeed] = useState(1);
  const T = 10;
  const run = (u: () => number) => {
    const t: number[] = [];
    let s = expDraw(u, rate);
    while (s < T) {
      t.push(s);
      s += expDraw(u, rate);
    }
    return { t, after: s };
  };
  const u = rng(seed);
  const { t } = run(u);
  const start = from / 2;
  const end = start + 2;
  const inside = t.filter((x) => x > start && x <= end).length;
  let gapSum = 0;
  let waitSum = 0;
  let hit = 0;
  const runs = 600;
  for (let i = 0; i < runs; i++) {
    const r = run(u);
    let before = 0;
    let next = r.after;
    for (const x of r.t) {
      if (x <= 5) before = x;
      else {
        next = x;
        break;
      }
    }
    gapSum += next - before;
    waitSum += next - 5;
    hit += r.t.filter((x) => x > start && x <= end).length;
  }
  const X = (v: number) => 15 + v * 49;
  return (
    <Viz label="arrivals at random">
      <Controls>
        <Stepper label="rate per minute" value={rate} min={1} max={5} onChange={setRate} />
        <Stepper label="window starts at" value={from} min={0} max={16} onChange={setFrom} format={(v) => (v / 2).toFixed(1)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          run again
        </button>
      </Controls>
      <svg viewBox="0 0 520 100" role="img" aria-label="Arrival times on a line with a window of two minutes" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        <rect x={X(start)} y={20} width={X(end) - X(start)} height={44} fill="var(--success)" opacity={0.2} />
        <line x1={X(0)} x2={X(10)} y1={50} y2={50} stroke="currentColor" />
        {t.map((x, i) => (
          <circle key={i} cx={X(x)} cy={50} r={5} fill="var(--link)" />
        ))}
        <path d={`M ${X(5)} 56 l 6 14 l -12 0 Z`} fill="var(--error)" />
        <text x={X(5)} y={84} fontSize={11} textAnchor="middle" fill="currentColor">
          you arrive
        </text>
        {[0, 2, 4, 6, 8, 10].map((v) => (
          <text key={v} x={X(v)} y={98} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>
            {v}
          </text>
        ))}
      </svg>
      <Readout>
        In this run {inside} {inside === 1 ? "arrival falls" : "arrivals fall"} in the green window of 2 minutes. Over {runs} more runs the average was {(hit / runs).toFixed(2)} (theory: {2 * rate}). You arrive at minute 5. Over those runs your average wait was {(waitSum / runs).toFixed(3)} minutes (theory: {(1 / rate).toFixed(3)}),
        and the average length of the gap you landed in was {(gapSum / runs).toFixed(3)}, about twice the average gap.
      </Readout>
    </Viz>
  );
}
