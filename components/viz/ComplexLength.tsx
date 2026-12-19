"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { Arrow } from "./VectorSum";
import { abs, add, cfmt, conj, expi, mul, scale } from "./cx";

const deg = (n: number) => `${fmt(n)}°`;

/** Strang 5.5 (length in C^n): each component of x = (x1, x2) is an arrow in its own complex plane. x^T x can be zero or complex; x^H x = |x1|^2 + |x2|^2 is the honest length squared. */
export function ComplexLength() {
  const [r1, setR1] = useState(1);
  const [t1, setT1] = useState(0);
  const [r2, setR2] = useState(1);
  const [t2, setT2] = useState(90);
  const x1 = scale(expi((t1 * Math.PI) / 180), r1);
  const x2 = scale(expi((t2 * Math.PI) / 180), r2);
  const xtx = add(mul(x1, x1), mul(x2, x2));
  const xhx = add(mul(conj(x1), x1), mul(conj(x2), x2)).re;
  const R = 2.5;
  const S = 7;

  const plane = (
    z: { re: number; im: number },
    name: string,
    color: string,
  ) => (
    <Plot
      xmin={-R}
      xmax={R}
      ymin={-R}
      ymax={R}
      width={200}
      height={200}
      label={`${name} in the complex plane`}
    >
      {(s) => (
        <>
          <Arrow s={s} x0={0} y0={0} x1={z.re} y1={z.im} color={color} />
          <text
            x={s.x(-R) + 6}
            y={s.y(R) + 16}
            fontSize={13}
            fill="currentColor"
          >
            {name} = {cfmt(z, 2)}
          </text>
        </>
      )}
    </Plot>
  );

  return (
    <Viz label="Two ways to square a complex vector">
      <Controls>
        <Stepper
          label="|x1|"
          value={r1}
          min={0}
          max={2}
          step={0.25}
          onChange={setR1}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="angle of x1"
          value={t1}
          min={-180}
          max={180}
          step={15}
          onChange={setT1}
          format={deg}
        />
      </Controls>
      <Controls>
        <Stepper
          label="|x2|"
          value={r2}
          min={0}
          max={2}
          step={0.25}
          onChange={setR2}
          format={(n) => fmt(n)}
        />
        <Stepper
          label="angle of x2"
          value={t2}
          min={-180}
          max={180}
          step={15}
          onChange={setT2}
          format={deg}
        />
      </Controls>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
        }}
      >
        {plane(x1, "x1", "var(--link)")}
        {plane(x2, "x2", "var(--link)")}
        <Plot
          xmin={-S}
          xmax={S}
          ymin={-S}
          ymax={S}
          width={260}
          height={260}
          label="x^T x (red) against x^H x (green)"
        >
          {(s) => (
            <>
              <circle
                cx={s.x(xtx.re)}
                cy={s.y(xtx.im)}
                r={6}
                fill="var(--error)"
              />
              <circle cx={s.x(xhx)} cy={s.y(0)} r={6} fill="var(--success)" />
              <text
                x={s.x(-S) + 6}
                y={s.y(S) + 16}
                fontSize={13}
                fill="currentColor"
              >
                red: xᵀx, green: xᴴx
              </text>
            </>
          )}
        </Plot>
      </div>
      <Readout>
        x = ({cfmt(x1, 2)}, {cfmt(x2, 2)}). Without conjugates, xᵀx = x1² + x2²
        = {cfmt(xtx, 3)}
        {abs(xtx) < 1e-9 && xhx > 0 ? ", zero for a nonzero vector" : ""}
        {Math.abs(xtx.im) > 1e-9 ? ", not even a real number" : ""}. With
        conjugates, xᴴx = |x1|² + |x2|² = {fmt(xhx)}, so ‖x‖ ={" "}
        {fmt(Math.sqrt(xhx))}. Turning either arrow leaves xᴴx alone, because
        only the lengths |x1| and |x2| enter it.
      </Readout>
    </Viz>
  );
}
