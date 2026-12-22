"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { pts } from "./ode";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

/** Blitzstein and Hwang, Example 4.3.13: the average winnings in the St Petersburg game never settle down. */
export function StPetersburg() {
  const [cap, setCap] = useState(41);
  const [seed, setSeed] = useState(3);
  const u = rng(seed);
  const games = 20000;
  let sum = 0;
  let best = 0;
  const path: [number, number][] = [];
  for (let g = 1; g <= games; g++) {
    let k = 1;
    while (u() < 0.5) k++;
    const pay = 2 ** Math.min(k, cap);
    sum += pay;
    best = Math.max(best, pay);
    if (g % 40 === 0) path.push([g, sum / g]);
  }
  const top = Math.max(10, ...path.map((p) => p[1])) * 1.1;
  const fair = cap + 1;
  return (
    <Viz label="the St Petersburg game">
      <Controls>
        <Stepper label="bank holds" value={cap} min={5} max={41} step={4} onChange={setCap} format={(v) => (v === 41 ? "no limit" : `2^${v}`)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          20,000 new games
        </button>
      </Controls>
      <Chart x={[0, games]} y={[0, top]} label="Average winnings per game against the number of games" height={220}>
        {(s) => (
          <>
            <polyline points={pts(path, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            {cap < 41 ? <line x1={s.x(0)} x2={s.x(games)} y1={s.y(fair)} y2={s.y(fair)} stroke="var(--success)" strokeWidth={2} strokeDasharray="6 4" /> : null}
          </>
        )}
      </Chart>
      <Readout>
        Average winnings so far, against the number of games. After {games.toLocaleString("en-IN")} games the average is {(sum / games).toFixed(2)} rupees, and the largest single prize was {best.toLocaleString("en-IN")}.{" "}
        {cap < 41 ? `If no prize can exceed 2^${cap}, the expectation is only ${fair} (dashed).` : "The expectation is infinite: the average drifts upwards for ever, in leaps made by rare enormous prizes."}
      </Readout>
    </Viz>
  );
}
