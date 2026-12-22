"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { expDraw, poissonPmf, rng } from "./prob";

/** Blitzstein and Hwang, section 13.2: one Poisson process, each arrival coloured by a coin; and two processes laid over each other. */
export function ThinAndMerge() {
  const [rate, setRate] = useState(3);
  const [p, setP] = useState(4);
  const [seed, setSeed] = useState(1);
  const u = rng(40 + seed);
  const times: { t: number; a: boolean }[] = [];
  for (let t = expDraw(u, rate); t < 6; t += expDraw(u, rate)) times.push({ t, a: u() < p / 10 });
  const la = (rate * p) / 10;
  const lb = rate - la;
  const v = rng(12);
  const R = 3000;
  const top = 14;
  const ca = new Array<number>(top + 1).fill(0);
  const cb = new Array<number>(top + 1).fill(0);
  let [sa, sb, sab, saa, sbb] = [0, 0, 0, 0, 0];
  for (let r = 0; r < R; r++) {
    let a = 0;
    let b = 0;
    for (let t = expDraw(v, rate); t < 2; t += expDraw(v, rate)) if (v() < p / 10) a++; else b++;
    if (a <= top) ca[a] += 1 / R;
    if (b <= top) cb[b] += 1 / R;
    sa += a; sb += b; sab += a * b; saa += a * a; sbb += b * b;
  }
  const cov = sab / R - (sa / R) * (sb / R);
  const cor = cov / Math.sqrt((saa / R - (sa / R) ** 2) * (sbb / R - (sb / R) ** 2));
  const X = (t: number) => 60 + t * 75;
  const rows: [string, (a: boolean) => boolean][] = [["all", () => true], ["red", (a) => a], ["blue", (a) => !a]];
  return (
    <Viz label="split and merge">
      <Controls>
        <Stepper label="rate" value={rate} min={1} max={5} onChange={setRate} />
        <Stepper label="chance of red" value={p} min={1} max={9} format={(x) => (x / 10).toFixed(1)} onChange={setP} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          new arrivals
        </button>
      </Controls>
      <svg viewBox="0 0 520 130" role="img" aria-label="Arrivals of a Poisson process, split into red and blue ones" style={{ width: "100%", maxWidth: 520, display: "block", margin: "0 auto" }}>
        {rows.map(([name, keep], i) => (
          <g key={name}>
            <text x={8} y={29 + i * 40} fontSize={13} fill="currentColor">{name}</text>
            <line x1={X(0)} x2={X(6)} y1={25 + i * 40} y2={25 + i * 40} stroke="currentColor" opacity={0.6} />
            {times.filter((q) => keep(q.a)).map((q, j) => (
              <circle key={j} cx={X(q.t)} cy={25 + i * 40} r={5} fill={q.a ? "var(--error)" : "var(--link)"} opacity={0.8} />
            ))}
          </g>
        ))}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <div style={{ flex: "1 1 240px" }}>
          <Bars width={260} height={150} label="Number of red arrivals in two minutes" bars={ca.map((h, k) => ({ x: k, h, h2: poissonPmf(2 * la, k) }))} />
        </div>
        <div style={{ flex: "1 1 240px" }}>
          <Bars width={260} height={150} label="Number of blue arrivals in two minutes" bars={cb.map((h, k) => ({ x: k, h, h2: poissonPmf(2 * lb, k) }))} />
        </div>
      </div>
      <Readout>
        Below: red and blue arrivals in two minutes, in {R} runs. Dots: Pois({(2 * la).toFixed(1)}) and Pois({(2 * lb).toFixed(1)}). The correlation of the two counts came out as {cor.toFixed(3)}. Knowing the reds tells nothing about the blues.
      </Readout>
    </Viz>
  );
}
