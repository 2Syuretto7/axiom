"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";
import { FNS } from "./calc";

const NS = [1, 2, 4, 8, 16, 32, 64, 128];
const KEYS = ["sq1", "sqrt", "recip", "exp", "sin"];

/** Lower sums (largest rectangles that fit under) and upper sums (smallest that cover), squeezing the area between them. */
export function UpperLowerSums() {
  const [key, setKey] = useState("sq1");
  const [ni, setNi] = useState(2);
  const F = FNS[key];
  const n = NS[ni];
  const dx = (F.b - F.a) / n;
  const bars = Array.from({ length: n }, (_, i) => {
    const x0 = F.a + i * dx;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k <= 40; k++) {
      const v = F.f(x0 + (dx * k) / 40);
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
    return { x0, lo, hi };
  });
  const lower = bars.reduce((t, b) => t + b.lo * dx, 0);
  const upper = bars.reduce((t, b) => t + b.hi * dx, 0);
  const pad = (F.b - F.a) * 0.08;
  const monotone = key !== "sin";
  return (
    <Viz label="upper and lower sums">
      <Controls>
        <Choice label="Function" value={key} onChange={setKey} options={KEYS.map((k) => ({ value: k, label: `f(x) = ${FNS[k].name}` }))} />
        <Stepper label="rectangles" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(i) => String(NS[i])} />
      </Controls>
      <p className="mono-line">
        lower = {fmt(lower, 5)} · upper = {fmt(upper, 5)} · <span className="hot">gap = {fmt(upper - lower, 5)}</span>
      </p>
      <Plot xmin={F.a - pad} xmax={F.b + pad} ymin={F.ymin} ymax={F.ymax} width={480} height={320} label={`Lower and upper sums with ${n} rectangles for y = ${F.name}. Lower ${fmt(lower, 4)}, upper ${fmt(upper, 4)}.`}>
        {(s) => (
          <>
            {bars.map(({ x0, lo, hi }, i) => {
              const w = Math.max(0.5, s.x(x0 + dx) - s.x(x0));
              return (
                <g key={i}>
                  <rect x={s.x(x0)} y={s.y(lo)} width={w} height={Math.max(0, s.y(0) - s.y(lo))} fill="var(--link)" opacity={0.3} stroke="var(--link)" strokeWidth={n > 32 ? 0 : 1} />
                  <rect x={s.x(x0)} y={s.y(hi)} width={w} height={Math.max(0, s.y(lo) - s.y(hi))} fill="var(--error)" opacity={0.3} stroke="var(--error)" strokeWidth={n > 32 ? 0 : 1} />
                </g>
              );
            })}
            <path d={curve(F.f, F.a - pad, F.b + pad, s, 500)} fill="none" stroke="currentColor" strokeWidth={2.2} />
          </>
        )}
      </Plot>
      <Readout>
        {`The area lies between the blue lower sum and the blue-plus-red upper sum. Exact area: ${F.exactText} ≈ ${fmt(F.exact ?? 0, 5)}. `}
        {monotone
          ? `For a monotone function the red strips slide across into one column of width Δx and height |f(b) − f(a)|, so the gap is exactly |f(b) − f(a)| · Δx = ${fmt(Math.abs(F.f(F.b) - F.f(F.a)) * dx, 5)}. Doubling n halves it.`
          : `sin x rises and then falls, so the lower sum uses left ends on one half and right ends on the other. The gap still shrinks in proportion to Δx.`}
      </Readout>
    </Viz>
  );
}
