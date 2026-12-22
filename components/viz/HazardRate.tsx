"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";

type Kind = "const" | "wear" | "infant" | "bath";
const H: Record<Kind, { h: (t: number) => number; I: (t: number) => number }> = {
  const: { h: () => 0.5, I: (t) => 0.5 * t },
  wear: { h: (t) => 0.4 * t, I: (t) => 0.2 * t * t },
  infant: { h: (t) => 0.5 / Math.sqrt(Math.max(t, 1e-9)), I: (t) => Math.sqrt(t) },
  bath: { h: (t) => 0.9 * Math.exp(-3 * t) + 0.1 + 0.04 * t * t, I: (t) => 0.3 * (1 - Math.exp(-3 * t)) + 0.1 * t + (0.04 * t ** 3) / 3 },
};

/** Ross 5.5.1 and Blitzstein and Hwang, exercises 5.48 and 5.49: the hazard rate decides the whole distribution, and says how the past matters. */
export function HazardRate() {
  const [kind, setKind] = useState<Kind>("const");
  const [a2, setAge] = useState(2);
  const age = a2 / 2;
  const { h, I } = H[kind];
  const G = (t: number) => Math.exp(-I(t));
  const next = (s: number) => G(age + s) / G(age);
  let mean = 0;
  for (let i = 0; i < 4000; i++) mean += next((i + 0.5) * 0.02) * 0.02;
  return (
    <Viz label="hazard and survival">
      <Controls>
        <Choice
          label="hazard rate"
          value={kind}
          onChange={setKind}
          options={[
            { value: "const", label: "constant" },
            { value: "wear", label: "wearing out" },
            { value: "infant", label: "improving with age" },
            { value: "bath", label: "bathtub" },
          ]}
        />
        <Stepper label="age now" value={a2} min={0} max={12} onChange={setAge} format={(v) => (v / 2).toFixed(1)} />
      </Controls>
      <Chart x={[0, 8]} y={[0, 2]} label="Hazard rate against age" height={150}>
        {(s) => (
          <>
            <path d={curve(h, 0.02, 8, s, 300, 2.5)} fill="none" stroke="var(--error)" strokeWidth={2} />
            <line x1={s.x(age)} x2={s.x(age)} y1={s.y(0)} y2={s.y(2)} stroke="currentColor" opacity={0.5} strokeDasharray="4 3" />
          </>
        )}
      </Chart>
      <Chart x={[0, 8]} y={[0, 1]} label="Survival probabilities for a new item and for the present one" height={190}>
        {(s) => (
          <>
            <path d={curve(G, 0, 8, s)} fill="none" stroke="var(--link)" strokeWidth={2} />
            <path d={curve(next, 0, 8, s)} fill="none" stroke="var(--success)" strokeWidth={2} strokeDasharray="7 4" />
          </>
        )}
      </Chart>
      <Readout>
        Above: the hazard rate at each age. Below: the probability of lasting another t, for a new item (solid) and for one that has reached age {age.toFixed(1)} (dashed). At that age the mean remaining life is {mean.toFixed(2)}.{" "}
        {kind === "const" ? "The two curves are the same at every age: no memory." : kind === "wear" ? "The older, the worse the prospects." : kind === "infant" ? "Having lasted so far is good news." : "Dangerous at first, safe in the middle, and wearing out at the end."}
      </Readout>
    </Viz>
  );
}
