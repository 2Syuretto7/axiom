"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const BASES = [0.5, 1.5, 2, 2.5, 2.7, Math.E, 2.8, 3, 4, 10];
const name = (b: number) => (b === Math.E ? "e" : fmt(b));

/** y = bˣ, its tangent at (0, 1) with slope ln b, and its mirror image log_b x. */
export function ExpLog() {
  const [i, setI] = useState(2);
  const b = BASES[i];
  const k = Math.log(b);
  // The slope at 0 measured the honest way, from a tiny chord.
  const h = 1e-6;
  const chord = (b ** h - b ** -h) / (2 * h);
  return (
    <Viz label="which base has slope 1 at 0?">
      <Controls>
        <Stepper label="base b" value={i} min={0} max={BASES.length - 1} onChange={setI} format={(j) => name(BASES[j])} />
      </Controls>
      <p className="mono-line">
        <span className="hot">y = {name(b)}ˣ</span> · tangent at (0, 1) · dashed: y = log<sub>{name(b)}</sub> x
      </p>
      <Plot xmin={-3} xmax={4} ymin={-3} ymax={5} width={440} height={420} label={`Graph of ${name(b)} to the x, its tangent line at (0, 1) with slope ${fmt(chord)}, and the logarithm to base ${name(b)}, its reflection in y = x.`}>
        {(s) => (
          <>
            <line x1={s.x(-3)} y1={s.y(-3)} x2={s.x(5)} y2={s.y(5)} stroke="currentColor" opacity={0.25} strokeDasharray="2 4" />
            <path d={curve((x) => x + 1, -3, 4, s)} fill="none" stroke="currentColor" opacity={0.25} strokeWidth={1.5} />
            <path d={curve((x) => 1 + k * x, -3, 4, s)} fill="none" stroke="var(--success)" strokeWidth={2} />
            <path d={curve((x) => b ** x, -3, 4, s, 500)} fill="none" stroke="var(--link)" strokeWidth={2.5} />
            <path d={curve((x) => (x > 0 ? Math.log(x) / k : NaN), 0.001, 4, s, 800)} fill="none" stroke="var(--error)" strokeWidth={2} strokeDasharray="6 4" />
            <circle cx={s.x(0)} cy={s.y(1)} r={4} fill="var(--link)" />
          </>
        )}
      </Plot>
      <Readout>
        {`Slope of ${name(b)}ˣ at x = 0, measured from a tiny chord: ${fmt(chord, 4)}. That is ln ${name(b)} = ${fmt(k, 4)}. `}
        {Math.abs(k - 1) < 1e-9
          ? "Slope exactly 1: the tangent is the faint line y = x + 1. This base is e."
          : k > 1
            ? "Steeper than the faint line y = x + 1 of slope 1: the base is too big."
            : k > 0
              ? "Shallower than the faint line y = x + 1 of slope 1: the base is too small."
              : "A base below 1 gives a decreasing exponential, with negative slope."}
      </Readout>
    </Viz>
  );
}
