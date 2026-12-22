"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** The start of Apostol's example: a single hump, 1 + cos πx on [−1, 1]. */
const hump = (x: number) => (Math.abs(x) <= 1 ? 1 + Math.cos(Math.PI * x) : 0);
/** An integral of the hump: the string struck with this velocity. */
const area = (x: number) => (x <= -1 ? 0 : x >= 1 ? 2 : x + 1 + Math.sin(Math.PI * x) / Math.PI);

/** Apostol, Volume 2, Theorem 9.2 (d'Alembert's solution with c = 1): f(x, t) = [F(x + t) + F(x − t)]/2 + ½∫G from x − t to x + t. The string is drawn with its two travelling parts. */
export function DalembertString() {
  const [k, setK] = useState(3);
  const [mode, setMode] = useState("plucked");
  const t = k / 5;
  const plucked = mode === "plucked";
  const left = (x: number) => (plucked ? hump(x + t) / 2 : area(x + t) / 2);
  const right = (x: number) => (plucked ? hump(x - t) / 2 : -area(x - t) / 2);
  const xs = Array.from({ length: 401 }, (_, i) => -5 + i / 40);
  return (
    <Viz label="Waves on a string">
      <Controls>
        <Stepper label="time ct" value={k} min={0} max={18} onChange={setK} format={(n) => fmt(n / 5, 1)} />
        <Choice
          label="start"
          options={[
            { value: "plucked", label: "pulled up and let go" },
            { value: "struck", label: "flat, but struck" },
          ]}
          value={mode}
          onChange={setMode}
        />
      </Controls>
      <Plot xmin={-5} xmax={5} ymin={-1.2} ymax={2.2} width={520} height={260} label="The string at one moment, with the wave moving left and the wave moving right.">
        {(s) => {
          const path = (f: (x: number) => number) => xs.map((x) => `${s.x(x).toFixed(1)},${s.y(f(x)).toFixed(1)}`).join(" ");
          return (
            <>
              <polyline points={path(left)} fill="none" stroke="var(--error)" strokeWidth={1.6} strokeDasharray="5 3" />
              <polyline points={path(right)} fill="none" stroke="var(--link)" strokeWidth={1.6} strokeDasharray="2 3" />
              <polyline points={path((x) => left(x) + right(x))} fill="none" stroke="currentColor" strokeWidth={2.4} />
            </>
          );
        }}
      </Plot>
      <Readout>
        {`Solid: the string at ct = ${fmt(t, 1)}. Dashed: the part φ₁(x + ct), moving left. Dotted: the part φ₂(x − ct), moving right. The height at x = 0 is ${fmt(left(0) + right(0), 2)}. ${
          plucked
            ? t >= 1
              ? "The two half-height humps have separated, and the string between them is flat."
              : "The two half-height humps still overlap, and their sum is the string."
            : "The velocity G was a hump at the start. The middle of the string is left raised, by half the area under G, and the raised part spreads at speed c."
        } Nothing has yet happened where |x| > ${fmt(1 + t, 1)}.`}
      </Readout>
    </Viz>
  );
}
