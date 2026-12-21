"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const STARTS: Record<string, { label: string; p: [number, number] }> = {
  one: { label: "push one mass", p: [1, 0] },
  same: { label: "in phase", p: [1, 1] },
  opposite: { label: "out of phase", p: [1, -1] },
};

/** Hirsch, Smale and Devaney section 6.2 and chapter 6, exercise 7: two equal masses joined to the walls by springs of stiffness k1 and to each other by a spring of stiffness k2. The equations x1'' = −(k1 + k2)x1 + k2x2, x2'' = k2x1 − (k1 + k2)x2 split into two harmonic oscillators, the in-phase mode of frequency √k1 and the out-of-phase mode of frequency √(k1 + 2k2). */
export function CoupledOscillators({ start = "one" }: Record<string, string>) {
  const [key, setKey] = useState(STARTS[start] ? start : "one");
  const [k2x10, setK2] = useState(1);
  const [T, setT] = useState(40);
  const k1 = 1;
  const k2 = k2x10 / 10;
  const w1 = Math.sqrt(k1);
  const w2 = Math.sqrt(k1 + 2 * k2);
  const [p1, p2] = STARTS[key].p;
  const u = (p1 + p2) / 2;
  const v = (p1 - p2) / 2;
  const x1 = (t: number) => u * Math.cos(w1 * t) + v * Math.cos(w2 * t);
  const x2 = (t: number) => u * Math.cos(w1 * t) - v * Math.cos(w2 * t);
  const exchange = Math.PI / (w2 - w1);
  return (
    <Viz label="Two coupled oscillators">
      <Controls>
        <Choice label="start" options={Object.entries(STARTS).map(([value, s]) => ({ value, label: s.label }))} value={key} onChange={setKey} />
        <Stepper label="coupling k2" value={k2x10} min={1} max={30} onChange={setK2} format={(n) => fmt(n / 10, 1)} />
        <Stepper label="time shown" value={T} min={10} max={120} step={10} onChange={setT} />
      </Controls>
      <Plot xmin={0} xmax={T} ymin={-2.2} ymax={2.2} width={520} height={220} label={`x1(t) and x2(t) for 0 ≤ t ≤ ${T}, coupling k2 = ${fmt(k2, 1)}.`}>
        {(s) => (
          <>
            <path d={curve(x1, 0, T, s, 1200)} fill="none" stroke="var(--link)" strokeWidth={1.6} />
            <path d={curve(x2, 0, T, s, 1200)} fill="none" stroke="var(--error)" strokeWidth={1.6} strokeDasharray="5 3" />
          </>
        )}
      </Plot>
      <Plot xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={260} height={260} label="The same motion as a curve in the configuration plane (x1, x2).">
        {(s) => (
          <polyline
            points={Array.from({ length: 1501 }, (_, i) => (T * i) / 1500)
              .map((t) => `${s.x(x1(t)).toFixed(1)},${s.y(x2(t)).toFixed(1)}`)
              .join(" ")}
            fill="none"
            stroke="var(--success)"
            strokeWidth={1}
          />
        )}
      </Plot>
      <Readout>
        The in-phase mode x1 = x2 has frequency √k1 = {fmt(w1, 3)}; the out-of-phase mode x1 = −x2 has frequency √(k1 + 2k2) = {fmt(w2, 3)}. Solid blue: x1(t); dashed red: x2(t). Starting from ({p1}, {p2}),{" "}
        {key === "one"
          ? `both modes are excited equally, so x1 = cos(${fmt((w2 - w1) / 2, 3)}t)·cos(${fmt((w1 + w2) / 2, 3)}t): beats. The energy passes wholly to the second mass after t = π/(ω2 − ω1) = ${fmt(exchange, 2)} and back again.`
          : key === "same"
            ? "only the in-phase mode is excited, the coupling spring never stretches, and the masses swing together for ever."
            : "only the out-of-phase mode is excited, and the masses swing in mirror image for ever."}{" "}
        The ratio of the frequencies is {fmt(w2 / w1, 4)}; the curve in the configuration plane closes up only when this ratio is rational.
      </Readout>
    </Viz>
  );
}
