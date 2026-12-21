"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Metric = "euclid" | "taxicab" | "max" | "railway" | "discrete";
const METRICS: Record<Metric, { name: string; d: (p: number[], q: number[]) => number; note: string }> = {
  euclid: {
    name: "Euclidean",
    d: (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]),
    note: "The Euclidean ball is the round disc we drew as children.",
  },
  taxicab: {
    name: "taxicab",
    d: (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]),
    note: "The taxicab ball is a diamond: moving diagonally costs the sum of the two legs.",
  },
  max: {
    name: "max",
    d: (p, q) => Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])),
    note: "The max ball is a square: only the larger of the two coordinate differences counts.",
  },
  railway: {
    name: "railway",
    d: (p, q) => {
      // Points on one ray through the hub travel directly; otherwise every journey goes through the hub at the origin.
      const cross = p[0] * q[1] - p[1] * q[0];
      const dot = p[0] * q[0] + p[1] * q[1];
      if (Math.abs(cross) < 1e-9 && dot >= 0) return Math.hypot(p[0] - q[0], p[1] - q[1]);
      return Math.hypot(p[0], p[1]) + Math.hypot(q[0], q[1]);
    },
    note: "In the railway metric every journey not along one ray from the hub goes through the hub, so a small ball is a piece of the ray through its centre, and a large one adds a disc around the hub.",
  },
  discrete: {
    name: "discrete",
    d: (p, q) => (p[0] === q[0] && p[1] === q[1] ? 0 : 1),
    note: "In the discrete metric the ball of radius at most 1 is the centre alone, and every larger ball is the whole plane.",
  },
};

/** Rudin 2.15 to 2.18, Pugh section 2.1 and Apostol 3.13: the open ball B(p, r) = {q : d(p, q) < r} drawn for five metrics on the plane. The shape of a ball depends on the metric, and so do the open sets built from balls. */
export function MetricBalls() {
  const [m, setM] = useState<Metric>("euclid");
  const [px, setPx] = useState(1);
  const [py, setPy] = useState(1);
  const [r10, setR10] = useState(10);
  const r = r10 / 10;
  const M = METRICS[m];
  const p = [px, py];
  const h = 0.1;
  const dots: { x: number; y: number }[] = [];
  for (let i = -30; i <= 30; i++) {
    for (let j = -30; j <= 30; j++) {
      const q = [i * h, j * h];
      const qq = [Math.round(q[0] * 1e6) / 1e6, Math.round(q[1] * 1e6) / 1e6];
      if (M.d(p, qq) < r) dots.push({ x: qq[0], y: qq[1] });
    }
  }
  return (
    <Viz label="balls in five metrics on the plane">
      <Controls>
        <Choice label="Metric" value={m} onChange={setM} options={(Object.keys(METRICS) as Metric[]).map((k) => ({ value: k, label: METRICS[k].name }))} />
        <Stepper label="centre x" value={px} min={-2} max={2} onChange={setPx} />
        <Stepper label="centre y" value={py} min={-2} max={2} onChange={setPy} />
        <Stepper label="radius" value={r10} min={2} max={40} step={2} onChange={setR10} format={(n) => fmt(n / 10, 1)} />
      </Controls>
      <Plot xmin={-3.1} xmax={3.1} ymin={-3.1} ymax={3.1} width={420} height={420} label={`The open ball of radius ${fmt(r, 1)} about (${px}, ${py}) in the ${M.name} metric.`}>
        {(s) => (
          <>
            {dots.map((d, k) => (
              <circle key={k} cx={s.x(d.x)} cy={s.y(d.y)} r={2.2} fill="var(--link)" opacity={0.7} />
            ))}
            <circle cx={s.x(px)} cy={s.y(py)} r={5} fill="var(--error)" />
            {m === "railway" ? <circle cx={s.x(0)} cy={s.y(0)} r={4} fill="none" stroke="currentColor" strokeWidth={1.5} /> : null}
          </>
        )}
      </Plot>
      <Readout>{`Dots are grid points q with d(p, q) < ${fmt(r, 1)}; the red dot is the centre p = (${px}, ${py}). ${M.note}`}</Readout>
    </Viz>
  );
}
