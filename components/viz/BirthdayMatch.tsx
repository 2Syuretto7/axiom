"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const DAYS = [12, 30, 100, 365, 1000, 10000];

/** Blitzstein and Hwang, Example 1.4.8: the probability that k people have a birthday match among n days, with a simulated room. */
export function BirthdayMatch() {
  const [k, setK] = useState(23);
  const [di, setDi] = useState(3);
  const [seed, setSeed] = useState(1);
  const n = DAYS[di];
  const miss = [1];
  for (let j = 1; j <= 100; j++) miss.push(miss[j - 1] * Math.max(0, (n - j + 1) / n));
  const half = miss.findIndex((q) => q < 0.5);
  const u = rng(seed * 31 + n);
  const seen = new Map<number, number>();
  for (let i = 0; i < k; i++) {
    const d = Math.floor(u() * n);
    seen.set(d, (seen.get(d) ?? 0) + 1);
  }
  const shared = [...seen.values()].filter((c) => c > 1).length;
  const W = 520;
  const H = 190;
  const X = (j: number) => 20 + (j / 100) * (W - 40);
  const Y = (p: number) => H - 20 - p * (H - 40);
  return (
    <Viz label="the birthday problem">
      <Controls>
        <Stepper label="people k" value={k} min={1} max={100} onChange={setK} />
        <Stepper label="days n" value={di} min={0} max={DAYS.length - 1} onChange={setDi} format={(v) => DAYS[v].toLocaleString("en-IN")} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          another room
        </button>
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Probability of at least one match against the number of people." style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        <line x1={X(0)} x2={X(100)} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity={0.5} />
        <line x1={X(0)} x2={X(100)} y1={Y(0.5)} y2={Y(0.5)} stroke="currentColor" opacity={0.3} strokeDasharray="4 4" />
        <polyline points={miss.map((q, j) => `${X(j)},${Y(1 - q)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2} />
        <circle cx={X(k)} cy={Y(1 - miss[k])} r={5} fill="var(--error)" />
        {[0, 20, 40, 60, 80, 100].map((j) => (
          <text key={j} x={X(j)} y={H - 4} fontSize={11} textAnchor="middle" fill="currentColor" opacity={0.7}>
            {j}
          </text>
        ))}
      </svg>
      <Readout>
        With {k} people and {n.toLocaleString("en-IN")} days, P(match) = {(1 - miss[k]).toFixed(4)}. There are {(k * (k - 1)) / 2} pairs.{" "}
        {half > 0 ? `The chance first passes one half at ${half} people.` : "Even 100 people are not enough to reach one half."} In this simulated room{" "}
        {shared === 0 ? "nobody shares a birthday" : `${shared} ${shared === 1 ? "day is" : "days are"} shared`}.
      </Readout>
    </Viz>
  );
}
