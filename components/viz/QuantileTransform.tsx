"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { rng } from "./prob";

type Kind = "expo" | "logistic" | "die";
const D: Record<Kind, { F: (x: number) => number; q: (u: number) => number; lo: number; hi: number; name: string }> = {
  expo: { F: (x) => (x > 0 ? 1 - Math.exp(-x) : 0), q: (u) => -Math.log(1 - u), lo: 0, hi: 6, name: "−ln(1 − u)" },
  logistic: { F: (x) => 1 / (1 + Math.exp(-x)), q: (u) => Math.log(u / (1 - u)), lo: -6, hi: 6, name: "ln(u/(1 − u))" },
  die: { F: (x) => Math.max(0, Math.min(1, Math.floor(x) / 6)), q: (u) => Math.ceil(6 * u), lo: 0, hi: 7, name: "6u rounded up" },
};

/** Blitzstein and Hwang, Theorem 5.3.1: feed a uniform random number into the inverse of a CDF and out comes a random variable with that CDF. */
export function QuantileTransform() {
  const [kind, setKind] = useState<Kind>("expo");
  const [u100, setU] = useState(70);
  const [seed, setSeed] = useState(1);
  const d = D[kind];
  const u = u100 / 100;
  const x = d.q(u);
  const r = rng(seed);
  const us = Array.from({ length: 60 }, () => r());
  return (
    <Viz label="any distribution from a uniform number">
      <Controls>
        <Choice
          label="target"
          value={kind}
          onChange={setKind}
          options={[
            { value: "expo", label: "exponential" },
            { value: "logistic", label: "logistic" },
            { value: "die", label: "a die" },
          ]}
        />
        <Stepper label="u" value={u100} min={2} max={98} step={2} onChange={setU} format={(v) => (v / 100).toFixed(2)} />
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          60 new values
        </button>
      </Controls>
      <Chart x={[d.lo, d.hi]} y={[0, 1]} label="CDF with uniform values on the vertical axis carried to the horizontal axis" height={260}>
        {(s) => (
          <>
            {us.map((v, i) => (
              <g key={i} stroke="var(--success)" opacity={0.55}>
                <line x1={s.x(d.lo)} x2={s.x(d.lo) + 9} y1={s.y(v)} y2={s.y(v)} strokeWidth={1.5} />
                <line x1={s.x(d.q(v)) + (kind === "die" ? (i % 9) * 1.5 - 6 : 0)} x2={s.x(d.q(v)) + (kind === "die" ? (i % 9) * 1.5 - 6 : 0)} y1={s.y(0)} y2={s.y(0) - 11} strokeWidth={1.5} />
              </g>
            ))}
            <path d={curve(d.F, d.lo, d.hi, s, 700)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <polyline points={`${s.x(d.lo)},${s.y(u)} ${s.x(x)},${s.y(u)} ${s.x(x)},${s.y(0)}`} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="5 3" />
          </>
        )}
      </Chart>
      <Readout>
        The height u = {u.toFixed(2)} is carried across to the curve and down to x = {d.name} = {x.toFixed(3)}. The green marks do the same for 60 uniform values: evenly scattered up the side, and crowded along the bottom where the curve is steep.
      </Readout>
    </Viz>
  );
}
