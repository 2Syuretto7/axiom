"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, curve, fmt } from "./plot";

const g = (t: number) => 1 / t;

function region(a: number, b: number, s: { x: (v: number) => number; y: (v: number) => number }): string {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const pts = Array.from({ length: 121 }, (_, j) => lo + ((hi - lo) * j) / 120);
  return `M ${s.x(lo)} ${s.y(0)} ${pts.map((t) => `L ${s.x(t)} ${s.y(g(t))}`).join(" ")} L ${s.x(hi)} ${s.y(0)} Z`;
}

/** The area under 1/t from 1 to x equals the area from a to ax: stretching by a horizontally and shrinking by a vertically. */
export function LogScaling() {
  const [x10, setX10] = useState(25);
  const [a10, setA10] = useState(20);
  const x = x10 / 10;
  const a = a10 / 10;
  const area1 = Math.log(x);
  const area2 = Math.log(a * x) - Math.log(a);
  return (
    <Viz label="Why log(ax) = log a + log x">
      <Controls>
        <Stepper label="x" value={x10} min={2} max={40} onChange={setX10} format={(n) => fmt(n / 10, 1)} />
        <Stepper label="a" value={a10} min={5} max={30} step={5} onChange={setA10} format={(n) => fmt(n / 10, 1)} />
      </Controls>
      <Plot xmin={-0.3} xmax={12.5} ymin={-0.1} ymax={2.2} width={480} height={260} label={`The graph of 1/t, with the region from 1 to ${fmt(x, 1)} shaded green and the region from ${fmt(a, 1)} to ${fmt(a * x, 2)} shaded blue.`}>
        {(s) => (
          <>
            <path d={region(1, x, s)} fill="var(--success)" opacity={0.35} />
            <path d={region(a, a * x, s)} fill="var(--link)" opacity={0.35} />
            <path d={curve(g, 0.46, 12.5, s, 300)} fill="none" stroke="currentColor" strokeWidth={2} />
          </>
        )}
      </Plot>
      <p className="mono-line">
        ∫ from 1 to {fmt(x, 1)} = {fmt(area1, 6)} · ∫ from {fmt(a, 1)} to {fmt(a * x, 2)} = {fmt(area2, 6)}
      </p>
      <Readout>
        {x < 1
          ? "With x < 1 the green integral runs backwards, so it counts as negative: log x < 0. The blue one runs backwards too, and the two still agree."
          : `The blue region is the green one stretched by ${fmt(a, 1)} sideways and squashed by ${fmt(a, 1)} vertically, since 1/(at) = (1/a)(1/t). Areas are unchanged, so log(${fmt(a * x, 2)}) − log(${fmt(a, 1)}) = log(${fmt(x, 1)}).`}
      </Readout>
    </Viz>
  );
}
