"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { curve, fmt, Plot } from "./plot";
import { primesTo, ZEROS } from "./special";

/** Riemann's explicit formula: ψ(x) as a line plus waves from the zeros of ζ. */
export function PrimeWaves() {
  const [n, setN] = useState(5);
  const [k, setK] = useState<"sum" | "waves">("sum");
  const a = 2;
  const b = 40;
  const P = primesTo(b);
  const psi = (x: number) => P.reduce((s, p) => s + (p <= x ? Math.floor(Math.log(x) / Math.log(p) + 1e-9) * Math.log(p) : 0), 0);
  const wave = (g: number) => (x: number) => {
    const l = g * Math.log(x);
    return (-2 * Math.sqrt(x) * (0.5 * Math.cos(l) + g * Math.sin(l))) / (0.25 + g * g);
  };
  const total = (x: number) => x - Math.log(2 * Math.PI) - 0.5 * Math.log(1 - 1 / (x * x)) + ZEROS.slice(0, n).reduce((s, g) => s + wave(g)(x), 0);
  let err = 0;
  for (let i = 0; i < 400; i++) { const x = a + ((i + 0.5) * (b - a)) / 400; err += Math.abs(psi(x) - total(x)) / 400; }
  return (
    <Viz label="waves that build the primes">
      <Controls>
        <Stepper label="pairs of zeros used" value={n} min={0} max={30} onChange={setN} />
        <Choice label="show" options={[{ value: "sum", label: "the sum" }, { value: "waves", label: "single waves" }]} value={k} onChange={setK} />
      </Controls>
      {k === "sum" ? (
        <Plot xmin={0} xmax={b} ymin={0} ymax={b + 1} width={600} height={400} label="The staircase psi and its approximation by zeros">
          {(s) => (
            <>
              <path d={curve(psi, a, b, s, 1600)} fill="none" stroke="currentColor" strokeWidth={1.8} opacity={0.6} />
              <path d={curve(total, a, b, s, 900)} fill="none" stroke="var(--link)" strokeWidth={2.2} />
            </>
          )}
        </Plot>
      ) : (
        <Plot xmin={0} xmax={b} ymin={-2} ymax={2} width={600} height={300} label="The waves of single zeros">
          {(s) => <>{ZEROS.slice(0, n).map((g, j) => <path key={g} d={curve(wave(g), a, b, s, 900)} fill="none" stroke={["var(--link)", "var(--success)", "var(--error)"][j % 3]} strokeWidth={j === n - 1 ? 2.6 : 1} opacity={j === n - 1 ? 1 : 0.45} />)}</>}
        </Plot>
      )}
      <Readout>
        {n === 0 ? "Without waves there is only the smooth curve close to the line y = x." : `The last wave used has the frequency ${ZEROS[n - 1].toFixed(2)} in log x.`} Mean distance between the staircase and the sum on this interval: {fmt(err, 3)}. Watch the steps form at 2, 3, 4, 5, 7, 8, 9, 11, 13, 16: the prime powers. No prime was put in; the curve uses only the zeros of ζ.
      </Readout>
    </Viz>
  );
}
