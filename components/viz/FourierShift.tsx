"use client";

import { useState } from "react";
import { abs, Arrow, c, exp, inv, Pair, plus, times } from "./complex";
import { Circ, Dot, Stage } from "./geo";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";

/** Moving the line of integration of a Fourier transform down towards a pole. */
export function FourierShift() {
  const [b, setB] = useState(0.5);
  const [xi, setXi] = useState(0.5);
  const past = b > 1;
  const hit = Math.abs(b - 1) < 0.01;
  const h = (x: number) => Math.exp(-2 * Math.PI * b * xi) / abs(plus(c(1), times(c(x, -b), c(x, -b))));
  const value = Math.PI * Math.exp(-2 * Math.PI * xi);
  let line = 0;
  for (let j = -40000; j < 40000; j++) {
    const z = c((j + 0.5) * 0.005, -b);
    line += times(exp(times(c(0, -2 * Math.PI * xi), z)), inv(plus(c(1), times(z, z)))).x * 0.005;
  }
  return (
    <Viz label="moving the line down">
      <Controls>
        <Stepper label="line at −b, b" value={b} min={0} max={1.6} step={0.1} onChange={setB} format={(x) => x.toFixed(1)} />
        <Stepper label="frequency" value={xi} min={0.1} max={1} step={0.1} onChange={setXi} format={(x) => x.toFixed(1)} />
      </Controls>
      <Pair names={["the z plane, f(z) = 1/(1 + z²)", "size of the integrand on the line"]}
        left={
          <Stage xmin={-2.6} xmax={2.6} ymin={-2} ymax={2} width={360} label="The line of integration and the poles" axes>
            {(s) => (
              <>
                <Arrow a={c(-2.5)} b={c(2.5)} s={s} width={1.2} opacity={0.4} />
                <Arrow a={c(-2.5, -b)} b={c(2.5, -b)} s={s} cls="tone-a" width={2.8} />
                {past ? <Circ c={c(0, -1)} r={0.25} s={s} cls="tone-c" /> : null}
                <Dot p={c(0, 1)} s={s} name="i" cls="tone-c" />
                <Dot p={c(0, -1)} s={s} name="−i" cls="tone-c" />
              </>
            )}
          </Stage>
        }
        right={
          <Plot xmin={-3} xmax={3} ymin={0} ymax={1.1} width={360} height={280} label="Modulus of the integrand">
            {(s) => (
              <>
                <path d={curve((x) => 1 / (1 + x * x), -3, 3, s)} fill="none" stroke="currentColor" opacity={0.35} strokeWidth={1.5} strokeDasharray="4 4" />
                <path d={curve(h, -3, 3, s, 400, 50)} fill="none" stroke="var(--link)" strokeWidth={2.4} />
              </>
            )}
          </Plot>
        }
      />
      <Readout>
        {hit ? "The line runs through the pole −i: no integral." : `The factor exp(−2πbξ) is ${fmt(Math.exp(-2 * Math.PI * b * xi), 4)}. The integral along this line is ${fmt(line, 4)}. ${past ? `The line has passed the pole, and the integral has lost the residue term π·exp(−2πξ) = ${fmt(value, 4)}.` : `It has not changed: it is π·exp(−2πξ) = ${fmt(value, 4)} for every b < 1.`}`}
      </Readout>
    </Viz>
  );
}
