"use client";

import { useState } from "react";
import { Pair } from "./complex";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

const SHAPES = {
  box: { label: "box", g: (u: number) => (Math.abs(u) <= 1 ? 1 : 0) },
  tent: { label: "tent", g: (u: number) => Math.max(0, 1 - Math.abs(u)) },
  two: { label: "two humps", g: (u: number) => (Math.abs(u) <= 1 ? 1.6 * Math.sin(Math.PI * u) ** 2 : 0) },
};
type Shape = keyof typeof SHAPES;

/** A function whose spectrum lies in [−M, M], on the real and on the imaginary axis. */
export function BandLimit() {
  const [k, setK] = useState<Shape>("tent");
  const [m, setM] = useState(1);
  const [y, setY] = useState(1);
  const { g } = SHAPES[k];
  const n = 300;
  const u = Array.from({ length: n }, (_, j) => -1 + (2 * (j + 0.5)) / n);
  const real = (x: number) => u.reduce((s, t) => s + g(t) * Math.cos(2 * Math.PI * m * t * x), 0) * ((2 * m) / n);
  const up = (h: number) => u.reduce((s, t) => s + g(t) * Math.exp(2 * Math.PI * m * t * h), 0) * ((2 * m) / n);
  const peak = real(0);
  return (
    <Viz label="band-limited functions">
      <Controls>
        <Choice label="spectrum" options={(Object.keys(SHAPES) as Shape[]).map((q) => ({ value: q, label: SHAPES[q].label }))} value={k} onChange={setK} />
        <Stepper label="M" value={m} min={0.25} max={2} step={0.25} onChange={setM} format={(x) => fmt(x, 2)} />
        <Stepper label="height y" value={y} min={0} max={6} step={0.5} onChange={setY} format={(x) => fmt(x, 1)} />
      </Controls>
      <Pair names={["the spectrum, zero outside [−M, M]", "f(x)/f(0) on the real axis"]}
        left={
          <Plot xmin={-2.5} xmax={2.5} ymin={0} ymax={1.8} width={360} height={240} label="The spectrum">
            {(s) => <path d={curve((t) => g(t / m), -2.5, 2.5, s, 800)} fill="var(--link)" fillOpacity={0.2} stroke="var(--link)" strokeWidth={2.4} />}
          </Plot>
        }
        right={
          <Plot xmin={-5} xmax={5} ymin={-0.8} ymax={1.1} width={360} height={240} label="f on the real axis">
            {(s) => <path d={curve((x) => real(x) / peak, -5, 5, s, 260)} fill="none" stroke="var(--success)" strokeWidth={2.4} />}
          </Plot>
        }
      />
      <Readout>
        On the real axis f stays bounded. Straight up it grows: at height y = {fmt(y, 1)}, f(iy)/f(0) = {up(y) / peak > 1e5 ? (up(y) / peak).toExponential(2).replace(/e\+(\d+)/, (_, d: string) => ` · 10${[...d].map((q) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+q]).join("")}`) : fmt(up(y) / peak, 2)}. {y > 0 ? `Then log|f(iy)|/y = ${fmt(Math.log(Math.abs(up(y))) / y, 2)}, while 2πM = ${fmt(2 * Math.PI * m, 2)}: the quotient approaches 2πM as y grows. ` : ""}The width of the band is the rate of growth.
      </Readout>
    </Viz>
  );
}
