"use client";

import { useState } from "react";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve } from "./plot";
import { normalDraw, phi, rng } from "./prob";

/** Blitzstein and Hwang, section 7.5: ellipses of constant density, a slice, and the regression line that is flatter than the long axis. */
export function BivariateNormal() {
  const [r10, setR] = useState(6);
  const [x4, setX] = useState(6);
  const rho = r10 / 10;
  const x0 = x4 / 4;
  const sd = Math.sqrt(1 - rho * rho);
  const u = rng(11);
  const pts = Array.from({ length: 700 }, () => {
    const a = normalDraw(u);
    return [a, rho * a + sd * normalDraw(u)];
  });
  const ellipse = (c: number, sx: (v: number) => number, sy: (v: number) => number) =>
    Array.from({ length: 91 }, (_, i) => {
      const t = (i * 2 * Math.PI) / 90;
      const a = c * Math.cos(t);
      return `${sx(a)},${sy(rho * a + sd * c * Math.sin(t))}`;
    }).join(" ");
  return (
    <Viz label="the bivariate normal">
      <Controls>
        <Stepper label="correlation" value={r10} min={-9} max={9} onChange={setR} format={(v) => (v / 10).toFixed(1)} />
        <Stepper label="slice at x" value={x4} min={-10} max={10} onChange={setX} format={(v) => (v / 4).toFixed(2)} />
      </Controls>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
        <div style={{ flex: "1 1 280px", maxWidth: 360 }}>
          <Chart x={[-3, 3]} y={[-3, 3]} width={360} height={340} label="Points, ellipses of equal density, the slice and the regression line">
            {(s) => (
              <>
                {pts
                  .filter((p) => Math.abs(p[0]) < 3 && Math.abs(p[1]) < 3)
                  .map((p, i) => (
                    <circle key={i} cx={s.x(p[0])} cy={s.y(p[1])} r={1.5} fill="currentColor" opacity={0.35} />
                  ))}
                {[1, 2].map((c) => (
                  <polyline key={c} points={ellipse(c, s.x, s.y)} fill="none" stroke="var(--link)" strokeWidth={1.8} />
                ))}
                <line x1={s.x(-3)} y1={s.y(-3 * rho)} x2={s.x(3)} y2={s.y(3 * rho)} stroke="var(--success)" strokeWidth={2} />
                <line x1={s.x(x0)} x2={s.x(x0)} y1={s.y(-3)} y2={s.y(3)} stroke="var(--error)" strokeWidth={1.8} />
                <circle cx={s.x(x0)} cy={s.y(rho * x0)} r={4.5} fill="var(--error)" />
              </>
            )}
          </Chart>
        </div>
        <div style={{ flex: "1 1 240px", maxWidth: 330 }}>
          <Chart x={[-3, 3]} y={[0, 1]} width={330} height={220} label="Density of Y before and after learning x">
            {(s) => (
              <>
                <path d={curve(phi, -3, 3, s)} fill="none" stroke="currentColor" opacity={0.6} strokeDasharray="5 4" />
                <path d={curve((y) => phi((y - rho * x0) / sd) / sd, -3, 3, s)} fill="none" stroke="var(--error)" strokeWidth={2} />
              </>
            )}
          </Chart>
        </div>
      </div>
      <Readout>
        Given X = {x0.toFixed(2)}, Y is normal with mean ρx = {(rho * x0).toFixed(2)} and variance 1 − ρ² = {(sd * sd).toFixed(2)} (solid curve; dashed is Y before you know X). The green line joins these means. It is flatter than the long axis of the ellipses: the forecast for Y is less extreme than X was.
      </Readout>
    </Viz>
  );
}
