"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const rupees = (v: number) => `₹${Math.round(v).toLocaleString("en-IN")}`;

/** ₹L more every day against p% more every day, both from ₹1000: the percentage always wins in the end. */
export function GrowthRace() {
  const [L, setL] = useState(100);
  const [p, setP] = useState(1);
  const start = 1000;
  const lin = (n: number) => start + L * n;
  const exp = (n: number) => start * (1 + p / 100) ** n;
  let cross = 1;
  while (exp(cross) <= lin(cross) && cross < 100000) cross++;
  const days = Math.max(30, Math.ceil(cross * 1.25));
  const top = Math.max(lin(days), exp(days));
  const W = 460;
  const H = 300;
  const pad = { l: 64, r: 14, t: 14, b: 30 };
  const X = (n: number) => pad.l + (n / days) * (W - pad.l - pad.r);
  const Y = (v: number) => H - pad.b - (v / top) * (H - pad.t - pad.b);
  const path = (f: (n: number) => number) => {
    let d = "";
    const steps = 200;
    for (let i = 0; i <= steps; i++) {
      const n = (days * i) / steps;
      d += `${i ? "L" : "M"}${X(n).toFixed(1)} ${Y(f(n)).toFixed(1)} `;
    }
    return d;
  };
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * top);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(t * days));
  return (
    <Viz>
      <Controls>
        <Stepper label="Steady: ₹ more a day" value={L} min={10} max={1000} step={10} onChange={setL} />
        <Stepper label="Compound: % more a day" value={p} min={0.5} max={10} step={0.5} onChange={setP} format={(v) => `${v}%`} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Both start at ₹1000. Adding ₹${L} a day against growing ${p}% a day: the compounder overtakes on day ${cross}.`} style={{ width: "100%", maxWidth: W }}>
        {yTicks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={Y(v)} y2={Y(v)} stroke="currentColor" opacity={0.08} />
            <text x={pad.l - 6} y={Y(v) + 4} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.6}>
              {rupees(v)}
            </text>
          </g>
        ))}
        {xTicks.map((n) => (
          <text key={n} x={X(n)} y={H - 10} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.6}>
            {n}
          </text>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={Y(0)} y2={Y(0)} stroke="currentColor" opacity={0.5} />
        <line x1={X(cross)} x2={X(cross)} y1={pad.t} y2={Y(0)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />
        <path d={path(lin)} fill="none" stroke="var(--success)" strokeWidth={2.5} />
        <path d={path(exp)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
      </svg>
      <p className="viz-legend">
        <span className="tone-b">
          <span className="swatch" />
          steady: 1000 + {L}n
        </span>
        <span className="tone-a">
          <span className="swatch" />
          compound: 1000 × {(1 + p / 100).toFixed(3).replace(/0+$/, "")}ⁿ
        </span>
      </p>
      <p className="mono-line">
        day {cross}: steady {rupees(lin(cross))} · compound <span className="hot">{rupees(exp(cross))}</span>
      </p>
      <Readout>
        {cross <= 1
          ? `The compounder is ahead from the first day.`
          : `The steady earner leads for ${cross - 1} day${cross === 2 ? "" : "s"}, and then, on day ${cross}, the compounder overtakes for good${cross > 365 ? ": more than a year, but it always happens" : ""}.`}
      </Readout>
    </Viz>
  );
}
