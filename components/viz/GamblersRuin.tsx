"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { pts } from "./ode";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { rng } from "./prob";

const win = (i: number, N: number, p: number) => {
  if (Math.abs(p - 0.5) < 1e-9) return i / N;
  const r = (1 - p) / p;
  return (1 - r ** i) / (1 - r ** N);
};

/** Blitzstein and Hwang, Example 2.7.3: the gambler's ruin, with the exact winning probability and simulated games. */
export function GamblersRuin() {
  const [p100, setP] = useState(49);
  const [N, setN] = useState(20);
  const [start, setStart] = useState(10);
  const [seed, setSeed] = useState(1);
  const p = p100 / 100;
  const i = Math.min(start, N - 1);
  const u = rng(seed);
  const paths: [number, number][][] = [];
  let wins = 0;
  for (let g = 0; g < 200; g++) {
    let x = i;
    let t = 0;
    const path: [number, number][] = [[0, x]];
    while (x > 0 && x < N && t < 20000) {
      x += u() < p ? 1 : -1;
      t++;
      if (g < 3 && t <= 300) path.push([t, x]);
    }
    if (x >= N) wins++;
    if (g < 3) paths.push(path);
  }
  const T = Math.max(20, ...paths.map((q) => q.length - 1));
  const colours = ["var(--link)", "var(--error)", "var(--success)"];
  return (
    <Viz label="the gambler's ruin">
      <Controls>
        <Stepper label="P(win a round)" value={p100} min={30} max={70} onChange={setP} format={(v) => (v / 100).toFixed(2)} />
        <Stepper label="total money N" value={N} min={4} max={60} step={2} onChange={setN} />
        <Stepper label="A starts with i" value={i} min={1} max={N - 1} onChange={setStart} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          200 new games
        </button>
      </Controls>
      <Chart x={[0, T]} y={[0, N]} label="A's fortune in three games" width={520} height={200}>
        {(s) => paths.map((q, k) => <polyline key={k} points={pts(q, s)} fill="none" stroke={colours[k]} strokeWidth={1.5} />)}
      </Chart>
      <Chart x={[0, N]} y={[0, 1]} label="Probability that A wins, against A's starting fortune" width={520} height={180}>
        {(s) => (
          <>
            <path d={curve((x) => win(x, N, p), 0, N, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <circle cx={s.x(i)} cy={s.y(win(i, N, p))} r={5} fill="var(--error)" />
          </>
        )}
      </Chart>
      <Readout>
        Above, three of the games: A&apos;s money against the number of rounds (the first 300). Below, the exact chance of winning for each starting fortune. From {i} out of {N}, A wins with probability {win(i, N, p).toFixed(4)}; in the 200 simulated games A won {wins}, a proportion of{" "}
        {(wins / 200).toFixed(3)}.
      </Readout>
    </Viz>
  );
}
