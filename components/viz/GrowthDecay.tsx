"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

type Mode = "growth" | "decay" | "cooling";

/** y′ = ky: equal time steps multiply y by equal factors; Newton's law of cooling shifts the same curve by the room temperature. */
export function GrowthDecay() {
  const [mode, setMode] = useState<Mode>("growth");
  const [ki, setKi] = useState(5);
  const k = ki / 20;
  const tmax = 20;
  const ambient = mode === "cooling" ? 25 : 0;
  const y0 = mode === "cooling" ? 90 : mode === "decay" ? 100 : 10;
  const sgn = mode === "growth" ? 1 : -1;
  const y = (t: number) => ambient + (y0 - ambient) * Math.exp(sgn * k * t);
  const T = Math.log(2) / k;
  const marks = Array.from({ length: Math.min(8, Math.floor(tmax / T) + 1) }, (_, i) => i * T).filter((t) => t <= tmax);
  const ymax = mode === "growth" ? Math.min(y(tmax), 2000) * 1.05 : y0 * 1.08;
  const tEnd = mode === "growth" ? Math.min(tmax, Math.log(2000 / y0) / k) : tmax;
  return (
    <Viz label="exponential growth and decay">
      <Controls>
        <Choice label="Model" value={mode} onChange={setMode} options={[{ value: "growth", label: "growth, y′ = ky" }, { value: "decay", label: "decay, y′ = −ky" }, { value: "cooling", label: "cooling, T′ = −k(T − 25)" }]} />
        <Stepper label="k" value={ki} min={1} max={16} onChange={setKi} format={(i) => fmt(i / 20, 2)} />
      </Controls>
      <p className="mono-line">
        {mode === "growth" ? "doubling time" : "half-life"} ln 2 / k = <span className="hot">{fmt(T, 3)}</span> · {mode === "cooling" ? `T(t) = 25 + 65e^(−${fmt(k, 2)}t)` : `y(t) = ${y0}e^(${sgn > 0 ? "" : "−"}${fmt(k, 2)}t)`}
      </p>
      <Plot xmin={-0.5} xmax={tmax + 0.5} ymin={mode === "cooling" ? 0 : -ymax * 0.04} ymax={ymax} width={480} height={290} label={`The solution of the ${mode} model with k = ${fmt(k, 2)}, marked at multiples of ${mode === "growth" ? "the doubling time" : "the half-life"}.`}>
        {(s) => (
          <>
            {mode === "cooling" ? <line x1={s.x(0)} x2={s.x(tmax)} y1={s.y(ambient)} y2={s.y(ambient)} stroke="var(--success)" strokeDasharray="6 4" /> : null}
            <path d={curve(y, 0, tEnd, s, 300)} fill="none" stroke="currentColor" strokeWidth={2.2} />
            {marks.filter((t) => t <= tEnd).map((t, i) => (
              <g key={i}>
                <line x1={s.x(t)} x2={s.x(t)} y1={s.y(ambient)} y2={s.y(y(t))} stroke="var(--link)" strokeDasharray="3 3" />
                <circle cx={s.x(t)} cy={s.y(y(t))} r={4} fill="var(--error)" />
                <text x={s.x(t) + 5} y={s.y(y(t)) - 6} fontSize={11} fill="currentColor">{fmt(y(t) - ambient, 2)}</text>
              </g>
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {mode === "growth"
          ? `The red points are one doubling time apart, and each value is twice the one before: the rate of growth is proportional to the size, so a fixed time always multiplies y by the same factor e^(kΔt). Increase k and the doubling time shrinks in proportion.`
          : mode === "decay"
            ? `The red points are one half-life apart, and each value is half the one before, whatever the starting amount. That is why a half-life is a property of the substance, not of the sample.`
            : `Newton's law of cooling: the coffee cools at a rate proportional to its excess temperature over the room (green, 25 °C). The labels show that excess, which halves every ln 2 / k minutes. The temperature itself approaches 25 °C but never reaches it.`}
      </Readout>
    </Viz>
  );
}
