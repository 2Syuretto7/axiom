"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Munkres section 8 (exercise 8.1) and Spivak 2-11: f(x, y) = (x² − y², 2xy), the map z ↦ z², has det Df = 4(x² + y²), nonzero except at 0. On a small disc about a ≠ 0 it is one-to-one, as the inverse function theorem says; a disc containing 0 is folded two-to-one. The plot shows a disc (grey) with radial and circular grid lines, and its image (blue). */
export function LocalInverse() {
  const [ax10, setAx] = useState(10);
  const [ay10, setAy] = useState(5);
  const [r10, setR] = useState(4);
  const a: [number, number] = [ax10 / 10, ay10 / 10];
  const r = r10 / 10;
  const f = (x: number, y: number): [number, number] => [x * x - y * y, 2 * x * y];
  const circles = [0.33, 0.67, 1].map((t) => Array.from({ length: 97 }, (_, i) => {
    const th = (i * 2 * Math.PI) / 96;
    return [a[0] + t * r * Math.cos(th), a[1] + t * r * Math.sin(th)] as [number, number];
  }));
  const spokes = Array.from({ length: 12 }, (_, k) => Array.from({ length: 21 }, (_, i) => {
    const th = (k * Math.PI) / 6;
    return [a[0] + (i / 20) * r * Math.cos(th), a[1] + (i / 20) * r * Math.sin(th)] as [number, number];
  }));
  const det = 4 * (a[0] * a[0] + a[1] * a[1]);
  const injective = Math.hypot(a[0], a[1]) > r;
  const R = 3;
  const line = (pts: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }, map: boolean) =>
    pts.map(([x, y]) => (map ? f(x, y) : [x, y])).map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  return (
    <Viz label="A local inverse for z ↦ z²">
      <Controls>
        <Stepper label="a₁" value={ax10} min={-15} max={15} onChange={setAx} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="a₂" value={ay10} min={-15} max={15} onChange={setAy} format={(v) => fmt(v / 10, 1)} />
        <Stepper label="radius" value={r10} min={1} max={10} onChange={setR} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-R} xmax={R} ymin={-R} ymax={R} width={380} height={380} label={`A disc of radius ${fmt(r, 1)} about (${fmt(a[0], 1)}, ${fmt(a[1], 1)}) and its image under (x² − y², 2xy).`}>
        {(s) => (
          <>
            {[...circles, ...spokes].map((p, i) => (
              <polyline key={`d${i}`} points={line(p, s, false)} fill="none" stroke="currentColor" opacity={0.35} />
            ))}
            {[...circles, ...spokes].map((p, i) => (
              <polyline key={`i${i}`} points={line(p, s, true)} fill="none" stroke={injective ? "var(--link)" : "var(--error)"} strokeWidth={1.2} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {`det Df(a) = 4|a|² = ${fmt(det, 3)}. ${injective ? "The disc misses 0, so it contains no pair z, −z: the map is one-to-one on it, and the image grid is a smoothly bent copy of the disc's grid." : "The disc contains 0 (or reaches it), so it contains pairs z and −z with the same square: the image is folded over itself and the map is not one-to-one there."} ${det === 0 ? "At a = 0 the derivative is 0 and no neighbourhood works." : "Shrinking the radius below |a| always restores a local inverse."}`}
      </Readout>
    </Viz>
  );
}
