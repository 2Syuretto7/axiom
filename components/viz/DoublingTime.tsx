"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const exact = (r: number) => Math.log(2) / Math.log(1 + r / 100);

/** The exact doubling time log 2 / log(1 + r/100) against the rule of 72. */
export function DoublingTime() {
  const [r, setR] = useState(6);
  const [k, setK] = useState(72);
  const T = exact(r);
  const R = k / r;
  const W = 460;
  const H = 280;
  const pad = { l: 40, r: 12, t: 12, b: 30 };
  const rmin = 2;
  const rmax = 30;
  const tmax = 40;
  const X = (v: number) => pad.l + ((v - rmin) / (rmax - rmin)) * (W - pad.l - pad.r);
  const Y = (v: number) => H - pad.b - (Math.min(v, tmax) / tmax) * (H - pad.t - pad.b);
  const path = (f: (v: number) => number) =>
    Array.from({ length: 281 }, (_, i) => rmin + i * 0.1)
      .map((v, i) => `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(f(v)).toFixed(1)}`)
      .join(" ");
  const err = R - T;
  return (
    <Viz>
      <Controls>
        <Stepper label="Rate r (% a period)" value={r} min={2} max={30} onChange={setR} />
        <Stepper label="Rule of" value={k} min={66} max={76} onChange={setK} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`At ${r}% the exact doubling time is ${T.toFixed(2)} periods; the rule of ${k} gives ${R.toFixed(2)}.`} style={{ width: "100%", maxWidth: W }}>
        {[0, 10, 20, 30, 40].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={Y(v)} y2={Y(v)} stroke="currentColor" opacity={0.08} />
            <text x={pad.l - 6} y={Y(v) + 4} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>
              {v}
            </text>
          </g>
        ))}
        {[2, 5, 10, 15, 20, 25, 30].map((v) => (
          <text key={v} x={X(v)} y={H - 10} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.6}>
            {v}%
          </text>
        ))}
        <path d={path(exact)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
        <path d={path((v) => k / v)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="6 4" />
        <line x1={X(r)} x2={X(r)} y1={pad.t} y2={Y(0)} stroke="currentColor" opacity={0.4} />
        <circle cx={X(r)} cy={Y(T)} r={5} fill="var(--link)" />
        <circle cx={X(r)} cy={Y(R)} r={4} fill="var(--success)" />
      </svg>
      <p className="viz-legend">
        <span className="tone-a">
          <span className="swatch" />
          exact: log 2 ÷ log(1 + r/100)
        </span>
        <span className="tone-b">
          <span className="swatch" />
          rule: {k} ÷ r
        </span>
      </p>
      <p className="mono-line">
        exact <span className="hot">{T.toFixed(2)}</span> · rule {R.toFixed(2)} · error {err >= 0 ? "+" : "−"}
        {Math.abs(err).toFixed(2)}
      </p>
      <Readout>
        At {r}% a period the money doubles in {T.toFixed(2)} periods. The rule of {k} says {R.toFixed(2)}, which is {Math.abs(err) < 0.05 ? "almost exactly right" : err > 0 ? `${Math.abs(err).toFixed(2)} too long` : `${Math.abs(err).toFixed(2)} too short`}.
      </Readout>
    </Viz>
  );
}
