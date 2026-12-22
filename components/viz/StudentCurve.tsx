"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { lgamma, normalDraw, phi, rng } from "./prob";

const T95 = [0, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131, 2.12, 2.11, 2.101, 2.093, 2.086];

/** Blitzstein and Hwang, section 10.4: Student's t density, and 95% intervals from small samples with 1.96 and with the right number. */
export function StudentCurve() {
  const [n, setN] = useState(4);
  const [right, setRight] = useState(false);
  const [seed, setSeed] = useState(1);
  const d = n - 1;
  const c = Math.exp(lgamma((d + 1) / 2) - lgamma(d / 2)) / Math.sqrt(d * Math.PI);
  const t = (x: number) => c * (1 + (x * x) / d) ** (-(d + 1) / 2);
  const q = right ? T95[d] : 1.96;
  const u = rng(seed * 13);
  const make = () => {
    const x = Array.from({ length: n }, () => normalDraw(u));
    const m = x.reduce((a, b) => a + b, 0) / n;
    const s = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / d);
    return { m, h: (q * s) / Math.sqrt(n) };
  };
  const rows = Array.from({ length: 40 }, make);
  const many = Array.from({ length: 4000 }, make);
  const hit = (r: { m: number; h: number }) => Math.abs(r.m) < r.h;
  return (
    <Viz label="small samples">
      <Controls>
        <Stepper label="sample size" value={n} min={2} max={21} onChange={setN} />
        <button type="button" className="viz-button" aria-pressed={right} onClick={() => setRight(!right)}>
          {right ? `use 1.96 instead of ${T95[d]}` : `use ${T95[d]} instead of 1.96`}
        </button>
        <button type="button" className="viz-button" onClick={() => setSeed(seed + 1)}>
          40 new samples
        </button>
      </Controls>
      <Chart x={[-5, 5]} y={[0, 0.42]} label="Student density against the normal density" height={190}>
        {(s) => (
          <>
            <path d={curve(phi, -5, 5, s)} fill="none" stroke="currentColor" strokeDasharray="5 4" opacity={0.7} />
            <path d={curve(t, -5, 5, s)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
          </>
        )}
      </Chart>
      <Chart x={[-5, 5]} y={[0, 41]} label="Forty intervals; those that miss the true mean are marked" height={240}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(0)} y1={s.y(0)} y2={s.y(41)} stroke="currentColor" />
            {rows.map((r, i) => (
              <line key={i} x1={s.x(Math.max(-5, r.m - r.h))} x2={s.x(Math.min(5, r.m + r.h))} y1={s.y(i + 1)} y2={s.y(i + 1)} stroke={hit(r) ? "var(--success)" : "var(--error)"} strokeWidth={2.4} />
            ))}
          </>
        )}
      </Chart>
      <Readout>
        Top: the t density with {d} {d === 1 ? "degree" : "degrees"} of freedom and the normal one (dashed). Below: intervals mean ± {q} · S/√{n} from 40 samples whose true mean is 0; {rows.filter((r) => !hit(r)).length} miss it. In 4000 more samples, {((100 * many.filter(hit).length) / 4000).toFixed(1)}% of the intervals contain it.
      </Readout>
    </Viz>
  );
}
