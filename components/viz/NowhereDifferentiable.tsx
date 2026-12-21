"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const phi = (x: number) => Math.abs(x - 2 * Math.round(x / 2));
const partial = (x: number, terms: number) => {
  let s = 0;
  for (let n = 0; n < terms; n++) s += Math.pow(0.75, n) * phi(Math.pow(4, n) * x);
  return s;
};

/** Rudin 7.18 and Pugh section 4.7 (Theorem 31): f(x) = Σ (3/4)ⁿ φ(4ⁿx), with φ(x) = |x| on [−1, 1] extended with period 2, is continuous by the M-test and differentiable nowhere. Zooming in never straightens the graph. */
export function NowhereDifferentiable() {
  const [terms, setTerms] = useState(6);
  const [zoom, setZoom] = useState(0);
  const c = 0.3;
  const w = 1.5 * Math.pow(4, -zoom);
  const xmin = c - w;
  const xmax = c + w;
  const N = 1200;
  const xs = Array.from({ length: N + 1 }, (_, i) => xmin + ((xmax - xmin) * i) / N);
  const ys = xs.map((x) => partial(x, terms));
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const pad = Math.max((hi - lo) * 0.1, 1e-6);
  const m = zoom + 1;
  const d = 0.5 * Math.pow(4, -m);
  const q1 = (partial(c + d, 14) - partial(c, 14)) / d;
  const q2 = (partial(c - d, 14) - partial(c, 14)) / -d;
  return (
    <Viz label="A continuous function with no derivative">
      <Controls>
        <Stepper label="terms" value={terms} min={1} max={12} onChange={setTerms} />
        <Stepper label="zoom (powers of 4)" value={zoom} min={0} max={5} onChange={setZoom} />
      </Controls>
      <Plot xmin={xmin} xmax={xmax} ymin={lo - pad} ymax={hi + pad} width={480} height={300} label={`Partial sum with ${terms} terms of Σ (3/4)ⁿ φ(4ⁿx), on the window of half-width ${fmt(w, 5)} around x = 0.3.`}>
        {(s) => (
          <>
            <polyline points={xs.map((x, i) => `${s.x(x)},${s.y(ys[i])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.4} />
            <line x1={s.x(c)} x2={s.x(c)} y1={s.y(lo - pad)} y2={s.y(hi + pad)} stroke="var(--error)" opacity={0.5} strokeDasharray="4 3" />
          </>
        )}
      </Plot>
      <Readout>
        {`Window half-width ${fmt(w, 6)} around x = 0.3. Difference quotients of f at x = 0.3 with steps ±½·4⁻ᵐ for m = ${m}: ${fmt(q1, 2)} and ${fmt(q2, 2)}. Rudin's proof shows one of them has absolute value at least (3ᵐ + 1)/2 = ${fmt((Math.pow(3, m) + 1) / 2, 1)}, so they cannot settle down. Each extra term adds corners four times closer together, at three quarters of the height.`}
      </Readout>
    </Viz>
  );
}
