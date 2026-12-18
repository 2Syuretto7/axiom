"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const BASES = [1.5, 2, 2.5, 2.6, 2.7, 2.71, 2.718, Math.E, 2.72, 2.75, 2.8, 3, 4];
const HS = [1, 0.1, 0.01, 0.001, 0.0001];

/** The slope of b^x at 0, as a limit of (b^h − 1)/h; it equals 1 exactly when b = e. */
export function ExpSlope() {
  const [bi, setBi] = useState(1);
  const [hi, setHi] = useState(0);
  const [xi, setXi] = useState(4);
  const b = BASES[bi];
  const h = HS[hi];
  const q = (b ** h - 1) / h;
  const m = Math.log(b);
  const x0 = (xi - 4) / 4;
  const y0 = b ** x0;
  const isE = b === Math.E;
  return (
    <Viz label="the slope of an exponential at 0">
      <Controls>
        <Stepper label="base b" value={bi} min={0} max={BASES.length - 1} onChange={setBi} format={(n) => (BASES[n] === Math.E ? "e" : String(BASES[n]))} />
        <Stepper label="h" value={hi} min={0} max={HS.length - 1} onChange={setHi} format={(n) => String(HS[n])} />
        <Stepper label="x" value={xi} min={0} max={8} onChange={setXi} format={(n) => fmt((n - 4) / 4, 2)} />
      </Controls>
      <p className="mono-line">
        (b^h − 1)/h = {fmt(q, 5)} · <span className="hot">slope at 0 = {fmt(m, 5)}</span> · slope at x = {fmt(x0, 2)}: {fmt(m, 4)} × {fmt(y0, 4)} = {fmt(m * y0, 4)}
      </p>
      <Plot xmin={-1.5} xmax={1.5} ymin={-0.5} ymax={4} width={420} height={300} label={`Graph of y = ${isE ? "e" : fmt(b, 3)}^x with its tangent lines at x = 0 and x = ${fmt(x0, 2)}.`}>
        {(s) => (
          <>
            <path d={curve((x) => b ** x, -1.5, 1.5, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            <line x1={s.x(-1.5)} y1={s.y(1 - 1.5 * m)} x2={s.x(1.5)} y2={s.y(1 + 1.5 * m)} stroke="var(--link)" strokeWidth={1.8} />
            <line x1={s.x(-1.5)} y1={s.y(1 - 1.5)} x2={s.x(1.5)} y2={s.y(1 + 1.5)} stroke="currentColor" strokeWidth={1} strokeDasharray="4 5" opacity={0.5} />
            <line x1={s.x(x0 - 0.6)} y1={s.y(y0 - 0.6 * m * y0)} x2={s.x(x0 + 0.6)} y2={s.y(y0 + 0.6 * m * y0)} stroke="var(--success)" strokeWidth={1.8} />
            <circle cx={s.x(0)} cy={s.y(1)} r={4} fill="var(--link)" />
            <circle cx={s.x(x0)} cy={s.y(y0)} r={4} fill="var(--success)" />
          </>
        )}
      </Plot>
      <Readout>
        {isE
          ? "For b = e the tangent at 0 (blue) coincides with the dashed line of slope 1. And at any x, the slope is 1 times the height: eˣ is its own derivative."
          : `For b = ${fmt(b, 4)} the slope at 0 is about ${fmt(m, 4)} (the dashed line has slope 1). ${m < 1 ? "Increase" : "Decrease"} b to bring the blue tangent onto the dashed line. At any other x the slope is this same number times the height b^x (green).`}
      </Readout>
    </Viz>
  );
}
