"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Hubbard Theorem 2.9.4 for f(x, y) = (x + y², y + x²) at 0: L = I and the Lipschitz ratio of Df is 2, so for R ≤ 1/4 the map is one-to-one on the ball of radius 2R and its image contains the ball of radius R. The plot shows the domain ball (grey grid), its image (blue), the guaranteed ball (dashed) and the curve xy = 1/4 where Df is singular (red). */
export function InverseBounds() {
  const [rho100, setRho] = useState(50);
  const rho = rho100 / 100;
  const f = (x: number, y: number): [number, number] => [x + y * y, y + x * x];
  const circle = (r: number) => Array.from({ length: 145 }, (_, i) => {
    const th = (i * 2 * Math.PI) / 144;
    return [r * Math.cos(th), r * Math.sin(th)] as [number, number];
  });
  const rings = [0.25, 0.5, 0.75, 1].map((t) => circle(t * rho));
  const spokes = Array.from({ length: 12 }, (_, k) => Array.from({ length: 21 }, (_, i) => {
    const th = (k * Math.PI) / 6;
    return [(i / 20) * rho * Math.cos(th), (i / 20) * rho * Math.sin(th)] as [number, number];
  }));
  const hyper = (sign: number) => Array.from({ length: 80 }, (_, i) => {
    const x = sign * (0.13 + (i * 2) / 80);
    return [x, 1 / (4 * x)] as [number, number];
  });
  const R = rho / 2;
  const ok = rho <= 0.5 + 1e-9;
  const crossesCritical = rho >= Math.SQRT1_2 - 1e-9;
  const pts = (p: [number, number][], s: { x: (v: number) => number; y: (v: number) => number }, map: boolean) =>
    p.map(([x, y]) => (map ? f(x, y) : [x, y])).map(([x, y]) => `${s.x(x)},${s.y(y)}`).join(" ");
  return (
    <Viz label="How large a neighbourhood the inverse function theorem guarantees">
      <Controls>
        <Stepper label="domain radius 2R" value={rho100} min={10} max={120} step={5} onChange={setRho} format={(v) => fmt(v / 100, 2)} />
      </Controls>
      <Plot xmin={-2} xmax={2} ymin={-2} ymax={2} width={380} height={380} label={`The ball of radius ${fmt(rho, 2)} about 0, its image under (x + y², y + x²), ${ok ? `the guaranteed ball of radius ${fmt(R, 3)}` : "no guaranteed ball"}, and the curve xy = 1/4 where the derivative is singular.`}>
        {(s) => (
          <>
            {[...rings, ...spokes].map((p, i) => (
              <polyline key={`d${i}`} points={pts(p, s, false)} fill="none" stroke="currentColor" opacity={0.3} />
            ))}
            {[...rings, ...spokes].map((p, i) => (
              <polyline key={`i${i}`} points={pts(p, s, true)} fill="none" stroke="var(--link)" strokeWidth={1.1} />
            ))}
            {ok && <polyline points={pts(circle(R), s, false)} fill="none" stroke="currentColor" strokeWidth={1.6} strokeDasharray="5 4" />}
            {[1, -1].map((sg) => (
              <polyline key={`h${sg}`} points={pts(hyper(sg), s, false)} fill="none" stroke="var(--error)" strokeWidth={1.4} />
            ))}
          </>
        )}
      </Plot>
      <Readout>
        {ok
          ? `With 2R = ${fmt(rho, 2)}, R = ${fmt(R, 3)} and the Lipschitz ratio needed is 1/(2R) = ${fmt(1 / (2 * R), 2)}, at least the true ratio 2. So f is one-to-one on the grey ball and its image contains the dashed ball of radius ${fmt(R, 3)}: every equation f(x) = y with |y| < ${fmt(R, 3)} has exactly one solution in the grey ball, and Newton's method from 0 finds it.`
          : `With 2R = ${fmt(rho, 2)} the Lipschitz ratio needed would be 1/(2R) = ${fmt(1 / rho, 2)}, smaller than the true ratio 2, so the theorem guarantees nothing at this size. ${crossesCritical ? "The ball now reaches the red curve xy = 1/4, where Df is singular, and the image grid starts to fold: f really is not one-to-one on balls this large." : "The map is in fact still one-to-one here; the theorem's bound is safe rather than sharp."}`}
      </Readout>
    </Viz>
  );
}
