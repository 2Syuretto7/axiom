"use client";

import { useMemo, useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Phi, normalDraw, rng } from "./prob";

const N = 400;
const PATHS = 4000;
const STEPS = 16;

/** One path on a fine grid. */
function onePath(seed: number) {
  const u = rng(seed);
  const p = [0];
  for (let i = 0; i < N; i++) p.push(p[i] + normalDraw(u) / Math.sqrt(N));
  return p;
}

/** Shares of simulated paths that reach x by time 1 and that end above x. Between grid points a path from a to b crosses x with probability exp(-2(x-a)(x-b)/dt). */
function shares(x: number, seed: number) {
  const u = rng(seed * 977 + 5);
  let reach = 0;
  let above = 0;
  for (let k = 0; k < PATHS; k++) {
    let a = 0;
    let hit = false;
    for (let i = 0; i < STEPS; i++) {
      const b = a + normalDraw(u) / Math.sqrt(STEPS);
      if (!hit) hit = b >= x || u() < Math.exp(-2 * (x - a) * (x - b) * STEPS);
      a = b;
    }
    if (hit) reach++;
    if (a >= x) above++;
  }
  return { reach: reach / PATHS, above: above / PATHS };
}

/** Ross and Peköz, proposition 7.9: after the first visit to x the path and its mirror image are equally likely. */
export function BrownianMirror() {
  const [x10, setX] = useState(8);
  const [seed, setSeed] = useState(4);
  const x = x10 / 10;
  const path = useMemo(() => onePath(seed), [seed]);
  const { reach, above } = useMemo(() => shares(x, seed), [x, seed]);
  const hit = path.findIndex((v) => v >= x);
  const line = (from: number, to: number, f: (v: number) => number, s: { x: (v: number) => number; y: (v: number) => number }) =>
    path
      .slice(from, to + 1)
      .map((v, i) => `${s.x((from + i) / N)},${s.y(Math.max(-3, Math.min(3, f(v))))}`)
      .join(" ");
  return (
    <Viz label="the path and its mirror image">
      <Controls>
        <Stepper label="level x" value={x10} min={2} max={20} onChange={setX} format={(v) => (v / 10).toFixed(1)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new paths
        </button>
      </Controls>
      <Chart x={[0, 1]} y={[-3, 3]} width={560} height={270} label="A Brownian path, and after its first visit to x also its reflection">
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(1)} y1={s.y(x)} y2={s.y(x)} stroke="var(--success)" strokeWidth={2} />
            <polyline points={line(0, N, (v) => v, s)} fill="none" stroke="var(--link)" strokeWidth={1.4} />
            {hit >= 0 && <polyline points={line(hit, N, (v) => 2 * x - v, s)} fill="none" stroke="var(--error)" strokeWidth={1.4} />}
          </>
        )}
      </Chart>
      <Readout>
        {hit >= 0 ? `This path reaches x at time ${(hit / N).toFixed(2)}; red is its mirror image from then on.` : "This path does not reach x by time 1. Try another."} Among {PATHS} paths, a share of{" "}
        {reach.toFixed(3)} reaches x and {above.toFixed(3)} ends above x. Theory: {(2 * (1 - Phi(x))).toFixed(3)} and {(1 - Phi(x)).toFixed(3)}.
      </Readout>
    </Viz>
  );
}
