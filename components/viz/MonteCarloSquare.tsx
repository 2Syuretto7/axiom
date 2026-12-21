"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** A small deterministic pseudo-random generator, so the picture is the same on every visit. */
function rng(seed: number) {
  let s = (seed * 2654435761) % 4294967296;
  return () => {
    s = (1664525 * s + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Hubbard sections 4.2 and 4.6: the area of the quarter disc x² + y² ≤ 1 in the unit square, π/4, is the probability that a uniformly random point lands in it. Monte Carlo estimates it from N random points, with error about 1/√N whatever the dimension; a grid of N points does better in two dimensions but needs exponentially many points in high dimension. */
export function MonteCarloSquare() {
  const [k, setK] = useState(6);
  const [seed, setSeed] = useState(1);
  const N = 2 ** k;
  const next = rng(seed);
  const pts = Array.from({ length: N }, () => [next(), next()] as [number, number]);
  const hits = pts.filter(([x, y]) => x * x + y * y <= 1).length;
  const mc = (4 * hits) / N;
  const m = Math.max(1, Math.round(Math.sqrt(N)));
  let g = 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (((i + 0.5) / m) ** 2 + ((j + 0.5) / m) ** 2 <= 1) g++;
  const grid = (4 * g) / (m * m);
  const show = pts.slice(0, 2048);
  return (
    <Viz label="Estimating an area by random points">
      <Controls>
        <Stepper label="points N" value={k} min={2} max={16} onChange={setK} format={(v) => `${2 ** v}`} />
        <Stepper label="seed" value={seed} min={1} max={50} onChange={setSeed} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={0} ymax={1} width={320} height={320} label={`${N} random points in the unit square; ${hits} fall in the quarter disc.`}>
        {(s) => (
          <>
            <path d={`M${s.x(1)},${s.y(0)}${Array.from({ length: 61 }, (_, i) => `L${s.x(Math.cos((i * Math.PI) / 120))},${s.y(Math.sin((i * Math.PI) / 120))}`).join("")}`} fill="none" stroke="currentColor" />
            {show.map(([x, y], i) => (
              <circle key={i} cx={s.x(x)} cy={s.y(y)} r={N > 1000 ? 1 : 2} fill={x * x + y * y <= 1 ? "var(--link)" : "var(--error)"} opacity={0.8} />
            ))}
          </>
        )}
      </Plot>
      <Readout>{`Monte Carlo: ${hits} of ${N} points inside, so π ≈ 4 × ${hits}/${N} = ${fmt(mc, 5)}, error ${fmt(Math.abs(mc - Math.PI), 5)}; the typical error is about 4·√(p(1 − p)/N) = ${fmt(4 * Math.sqrt((Math.PI / 4) * (1 - Math.PI / 4) / N), 5)}. A ${m} × ${m} grid of midpoints gives ${fmt(grid, 5)}, error ${fmt(Math.abs(grid - Math.PI), 5)}.${N > 2048 ? " Only the first 2048 points are drawn." : ""}`}</Readout>
    </Viz>
  );
}
