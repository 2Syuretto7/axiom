"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const ROOM = 20;
const K = 0.125;
const T0 = 70;
const MILK = 1;
const END = 20;

/** Newton's law of cooling for a cup of coffee, with milk (one part to five) added at a chosen time: when should the milk go in? */
export function CoffeeCooling() {
  const [tm, setTm] = useState(10);
  const [k8, setK8] = useState(4);
  const k = (K * k8) / 4;
  const cool = (T: number, t: number) => ROOM + (T - ROOM) * Math.exp(-k * t);
  const mix = (T: number) => (5 * T + MILK) / 6;
  const early = (t: number) => cool(mix(T0), t);
  const before = cool(T0, tm);
  const after = mix(before);
  const late = (t: number) => (t < tm ? cool(T0, t) : cool(after, t - tm));
  const n = 200;
  const pathOf = (f: (t: number) => number, s: { x: (v: number) => number; y: (v: number) => number }) => {
    const pts: string[] = [];
    for (let i = 0; i <= n; i++) { const t = (END * i) / n; pts.push(`${s.x(t)},${s.y(f(t))}`); }
    if (f === late) {
      // draw the jump as a vertical drop at the moment the milk goes in
      const j = Math.round((tm / END) * n);
      pts.splice(j, 0, `${s.x(tm)},${s.y(before)}`, `${s.x(tm)},${s.y(after)}`);
    }
    return "M" + pts.join("L");
  };
  return (
    <Viz label="Newton's law of cooling: milk first or milk later?">
      <Controls>
        <Stepper label="milk added at minute" value={tm} min={0} max={END} onChange={setTm} />
        <Stepper label="cooling constant k" value={k8} min={1} max={8} onChange={setK8} format={(i) => fmt((K * i) / 4, 4)} />
      </Controls>
      <p className="mono-line">
        <span style={{ color: "var(--link)" }}>milk at once: {fmt(early(END), 2)} °C at minute {END}</span> · <span style={{ color: "var(--error)" }}>milk at minute {tm}: {fmt(late(END), 2)} °C</span> · <span className="hot">difference {fmt(early(END) - late(END), 2)} °C</span>
      </p>
      <Plot xmin={0} xmax={END} ymin={15} ymax={72} width={500} height={280} label={`Coffee temperature over ${END} minutes, with milk added at once and at minute ${tm}.`}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(END)} y1={s.y(ROOM)} y2={s.y(ROOM)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />
            <text x={s.x(END) - 4} y={s.y(ROOM) - 5} textAnchor="end" fontSize={12} fill="currentColor">room, 20 °C</text>
            <path d={pathOf(early, s)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
            <path d={pathOf(late, s)} fill="none" stroke="var(--error)" strokeWidth={2.4} />
          </>
        )}
      </Plot>
      <Readout>
        {`The coffee starts at 70 °C in a 20 °C room and obeys T′ = −k(T − 20), so T = 20 + (T₀ − 20)e^(−kt): the excess over room temperature decays exponentially, halving every ln 2 / k = ${fmt(Math.log(2) / k, 2)} minutes. Adding one part of milk at 1 °C to five parts of coffee replaces T by (5T + 1)/6. Hot coffee loses heat faster than warm coffee, so keeping it hot (milk later) makes it lose more heat overall: the later the milk, the cooler the final cup.`}
      </Readout>
    </Viz>
  );
}
