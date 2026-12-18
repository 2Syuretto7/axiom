"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** The n solutions of zⁿ = c: absolute value |c|^(1/n), arguments (θ + 2πk)/n, the corners of a regular n-gon. */
export function ComplexRoots() {
  const [n, setN] = useState(5);
  const [deg, setDeg] = useState(90);
  const [r10, setR10] = useState(10);
  const r = r10 / 10;
  const th = (deg * Math.PI) / 180;
  const rho = Math.pow(r, 1 / n);
  const roots = Array.from({ length: n }, (_, k) => {
    const a = (th + 2 * Math.PI * k) / n;
    return [rho * Math.cos(a), rho * Math.sin(a), a] as const;
  });
  const show = (x: number, y: number) => `${fmt(x, 3)} ${y < 0 ? "−" : "+"} ${fmt(Math.abs(y), 3)}i`;
  return (
    <Viz label="The nth roots of a complex number">
      <Controls>
        <Stepper label="n" value={n} min={2} max={12} onChange={setN} />
        <Stepper label="arg c (degrees)" value={deg} min={0} max={350} step={10} onChange={setDeg} />
        <Stepper label="|c|" value={r10} min={2} max={20} onChange={setR10} format={(v) => fmt(v / 10, 1)} />
      </Controls>
      <Plot xmin={-2.2} xmax={2.2} ymin={-2.2} ymax={2.2} width={360} height={360} label={`The number c with absolute value ${fmt(r, 1)} and argument ${deg} degrees, and its ${n} nth roots on the circle of radius ${fmt(rho, 3)}.`}>
        {(s) => (
          <>
            <circle cx={s.x(0)} cy={s.y(0)} r={s.x(rho) - s.x(0)} fill="none" stroke="currentColor" opacity={0.3} />
            <path d={roots.map(([x, y], k) => `${k ? "L" : "M"} ${s.x(x)} ${s.y(y)}`).join(" ") + " Z"} fill="var(--link)" opacity={0.12} stroke="var(--link)" />
            {roots.map(([x, y], k) => (
              <circle key={k} cx={s.x(x)} cy={s.y(y)} r={k === 0 ? 6 : 4} fill="var(--link)" />
            ))}
            <line x1={s.x(0)} y1={s.y(0)} x2={s.x(r * Math.cos(th))} y2={s.y(r * Math.sin(th))} stroke="var(--success)" strokeWidth={2} />
            <circle cx={s.x(r * Math.cos(th))} cy={s.y(r * Math.sin(th))} r={6} fill="var(--success)" />
          </>
        )}
      </Plot>
      <p className="mono-line">
        c = {show(r * Math.cos(th), r * Math.sin(th))} · first root {show(roots[0][0], roots[0][1])} · its {n}th power = {show(Math.pow(rho, n) * Math.cos(n * roots[0][2]), Math.pow(rho, n) * Math.sin(n * roots[0][2]))}
      </p>
      <Readout>
        {`Multiplying complex numbers multiplies absolute values and adds arguments, so zⁿ = c needs |z|ⁿ = |c| and n·arg z = arg c + 2πk. That gives |z| = ${fmt(rho, 3)} and ${n} different arguments ${deg}°/${n} + k·360°/${n}, the corners of a regular ${n}-gon. Adding 360° to arg c changes nothing about c but rotates the choice of root.`}
      </Readout>
    </Viz>
  );
}
