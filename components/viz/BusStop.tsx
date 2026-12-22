"use client";

import { useState } from "react";
import { GAP_OPTIONS, GAPS, type Gap } from "./gaps";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const ROW = 14;
const ROWS = 5;

/** Ross and Peköz, proposition 6.12 and exercise 6.3: passengers arriving at random fall into long gaps more often. */
export function BusStop() {
  const [gap, setGap] = useState<Gap>("bunched");
  const [k, setK] = useState(12);
  const [seed, setSeed] = useState(1);
  const total = ROW * ROWS;
  const u = rng(seed * 41 + 3);
  const bus = [0];
  while (bus[bus.length - 1] < total) bus.push(bus[bus.length - 1] + GAPS[gap].draw(u));
  const v = rng(seed * 7 + 1);
  const people = Array.from({ length: k }, () => v() * total);
  // long run: many people and many buses
  const w = rng(99);
  let wait = 0;
  let around = 0;
  const many = 20000;
  const stops = [0];
  while (stops[stops.length - 1] < 20000) stops.push(stops[stops.length - 1] + GAPS[gap].draw(w));
  for (let i = 0; i < many; i++) {
    const x = w() * 20000;
    let lo = 0;
    let hi = stops.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (stops[mid] <= x) lo = mid;
      else hi = mid;
    }
    wait += (stops[hi] - x) / many;
    around += (stops[hi] - stops[lo]) / many;
  }
  const sx = (t: number) => 10 + ((t % ROW) / ROW) * 580;
  const sy = (t: number) => 24 + Math.floor(t / ROW) * 34;
  return (
    <Viz label="arriving at the bus stop">
      <Choice label="time between buses" options={GAP_OPTIONS} value={gap} onChange={setGap} />
      <Controls>
        <Stepper label="passengers" value={k} min={4} max={60} step={8} onChange={setK} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another day
        </button>
      </Controls>
      <svg viewBox="0 0 600 180" role="img" aria-label="Buses as bars on a time axis in five rows, passengers as dots" style={{ width: "100%", maxWidth: 600, display: "block", margin: "0 auto" }}>
        {Array.from({ length: ROWS }, (_, r) => (
          <line key={r} x1={10} x2={590} y1={24 + r * 34} y2={24 + r * 34} stroke="currentColor" opacity={0.35} />
        ))}
        {bus.filter((b) => b < total).map((b, i) => (
          <line key={i} x1={sx(b)} x2={sx(b)} y1={sy(b) - 9} y2={sy(b) + 9} stroke="var(--link)" strokeWidth={2.5} />
        ))}
        {people.map((p, i) => (
          <circle key={i} cx={sx(p)} cy={sy(p)} r={4} fill="var(--error)" />
        ))}
      </svg>
      <Readout>
        The mean gap between buses is 1. For {many.toLocaleString("en-IN")} passengers arriving at random moments, the gap they fall into has the mean {around.toFixed(2)} and their wait the mean {wait.toFixed(2)}. The formula E(X²)/(2μ) gives {(GAPS[gap].second / 2).toFixed(2)}.
      </Readout>
    </Viz>
  );
}
