"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { rng } from "./prob";

const N = 100000;

/** Ross and Peköz, section 1.9: independent events with probabilities 1/n^a. Do finitely or infinitely many happen? */
export function InfinitelyOften() {
  const [a, setA] = useState(10);
  const [seed, setSeed] = useState(1);
  const al = a / 10;
  const runs = Array.from({ length: 8 }, (_, r) => {
    const u = rng(1000 * seed + 10 * a + r);
    const hits: number[] = [];
    for (let n = 1; n <= N; n++) if (u() < n ** -al) hits.push(n);
    return hits;
  });
  let sum = 0;
  for (let n = 1; n <= N; n++) sum += n ** -al;
  const last = runs.map((h) => h[h.length - 1]);
  return (
    <Viz label="finitely or infinitely often">
      <Controls>
        <Stepper label="probability of the n-th event 1/n^a, a =" value={a} min={6} max={20} step={2} format={(v) => (v / 10).toFixed(1)} onChange={setA} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          eight new runs
        </button>
      </Controls>
      <Chart x={[0, 5]} y={[0, 8]} height={230} label="The numbers of the events that happened, on a logarithmic scale, in eight runs">
        {(s) => (
          <>
            {runs.map((h, r) => (
              <g key={r}>
                <line x1={s.x(0)} x2={s.x(5)} y1={s.y(r + 0.5)} y2={s.y(r + 0.5)} stroke="currentColor" opacity={0.25} />
                {h.filter((_, i) => i < 60 || i % Math.ceil(h.length / 200) === 0).map((n) => (
                  <circle key={n} cx={s.x(Math.log10(n))} cy={s.y(r + 0.5)} r={3.2} fill="var(--link)" opacity={0.6} />
                ))}
              </g>
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Eight runs with {N} events each; the scale shows the power of ten. Numbers of events that happened: {runs.map((h) => h.length).join(", ")}; expected {sum.toFixed(1)}. Last one: {last.join(", ")}. {al > 1 ? "The sum of all probabilities is finite, and soon nothing happens any more." : "The sum of all probabilities is infinite, and it never ends."}
      </Readout>
    </Viz>
  );
}
