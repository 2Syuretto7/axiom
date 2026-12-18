"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const NS = [1, 2, 4, 8, 16, 64];

/** ln x defined as the area under 1/t from 1 to x, trapped between lower and upper sums; locating e by where the area reaches 1. */
export function LogBounds() {
  const [xi, setXi] = useState(40);
  const [ni, setNi] = useState(3);
  const x = xi / 20;
  const n = NS[ni];
  const lo = Math.min(1, x);
  const hi = Math.max(1, x);
  const h = (hi - lo) / n;
  const sign = x >= 1 ? 1 : -1;
  const ts = Array.from({ length: n }, (_, i) => lo + i * h);
  const lower = ts.reduce((s, t) => s + h / (t + h), 0);
  const upper = ts.reduce((s, t) => s + h / t, 0);
  const area = Math.log(hi) - Math.log(lo);
  let verdict = "";
  if (x > 1 && lower > 1) verdict = `The lower sum already exceeds 1, so ln ${fmt(x, 2)} > 1 and therefore e < ${fmt(x, 2)}.`;
  else if (x > 1 && upper < 1) verdict = `The upper sum is still below 1, so ln ${fmt(x, 2)} < 1 and therefore e > ${fmt(x, 2)}.`;
  else if (x > 1) verdict = `The sums straddle 1, so these rectangles cannot yet tell whether ${fmt(x, 2)} is above or below e. Use more rectangles.`;
  else if (x < 1) verdict = `For x < 1 the integral runs backwards, from 1 down to x, so ln x is minus this area.`;
  else verdict = "At x = 1 there is no area: ln 1 = 0.";
  return (
    <Viz label="the logarithm as an area">
      <Controls>
        <Stepper label="x" value={xi} min={4} max={100} onChange={setXi} format={(i) => fmt(i / 20, 2)} />
        <Stepper label="rectangles" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
      </Controls>
      <p className="mono-line">
        lower sum {fmt(sign * (sign > 0 ? lower : upper), 5)} · upper sum {fmt(sign * (sign > 0 ? upper : lower), 5)} · <span className="hot">ln x = {fmt(sign * area, 5)}</span>
      </p>
      <Plot xmin={0} xmax={5.3} ymin={-0.1} ymax={2.6} width={460} height={280} label={`The area under y = 1/t between 1 and ${fmt(x, 2)}, with ${n} upper and lower rectangles.`}>
        {(s) => (
          <>
            {ts.map((t, i) => (
              <g key={i}>
                <rect x={s.x(t)} y={s.y(1 / t)} width={Math.max(1, s.x(t + h) - s.x(t))} height={s.y(0) - s.y(1 / t)} fill="var(--error)" opacity={0.18} stroke="var(--error)" strokeWidth={0.5} />
                <rect x={s.x(t)} y={s.y(1 / (t + h))} width={Math.max(1, s.x(t + h) - s.x(t))} height={s.y(0) - s.y(1 / (t + h))} fill="var(--link)" opacity={0.35} />
              </g>
            ))}
            <path d={curve((t) => 1 / t, 0.38, 5.3, s, 400)} fill="none" stroke="currentColor" strokeWidth={2} />
            <line x1={s.x(Math.E)} x2={s.x(Math.E)} y1={s.y(0)} y2={s.y(2.6)} stroke="var(--success)" strokeDasharray="5 4" />
            <line x1={s.x(1)} x2={s.x(1)} y1={s.y(0)} y2={s.y(1)} stroke="currentColor" strokeDasharray="2 3" />
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(0)} y2={s.y(1 / x)} stroke="var(--error)" strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {`${verdict} Blue rectangles fit under the curve (a lower sum), and the red outlines cover it (an upper sum); since 1/t is decreasing, the lower sum uses right endpoints. The green dashed line is at e ≈ 2.71828, the one point where the area from 1 is exactly 1.`}
      </Readout>
    </Viz>
  );
}
