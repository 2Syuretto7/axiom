"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

const g = (x: number) => 0.5 + 0.3 * Math.sin(2 * Math.PI * x) + 0.1 * Math.cos(5 * x);
const L = 0.3 * 2 * Math.PI + 0.5;

/** Pugh section 4.7 (Theorems 32 and 33): to show that the functions with a bounded difference quotient at some point form a nowhere dense set, perturb any g by a sawtooth of height ε/2 and N teeth. The sum stays within ε of g but has slope at least εN − L in absolute value on every tooth. */
export function SawtoothPerturb() {
  const [e100, setE100] = useState(10);
  const [teeth, setTeeth] = useState(10);
  const eps = e100 / 100;
  const saw = (x: number) => {
    const u = (x * teeth) % 1;
    return (eps / 2) * (u < 0.5 ? 2 * u : 2 - 2 * u);
  };
  const xs = Array.from({ length: 1601 }, (_, i) => i / 1600);
  const slope = eps * teeth;
  return (
    <Viz label="Perturbing a function by a steep sawtooth">
      <Controls>
        <Stepper label="ε" value={e100} min={2} max={30} step={2} onChange={setE100} format={(v) => fmt(v / 100, 2)} />
        <Stepper label="teeth" value={teeth} min={2} max={200} step={2} onChange={setTeeth} />
      </Controls>
      <Plot xmin={0} xmax={1} ymin={0} ymax={1.1} width={480} height={300} label={`A smooth g, the band of half-width ${fmt(eps, 2)} around it, and g plus a sawtooth with ${teeth} teeth.`}>
        {(s) => (
          <>
            <polygon points={[...xs.map((x) => `${s.x(x)},${s.y(g(x) + eps)}`), ...xs.slice().reverse().map((x) => `${s.x(x)},${s.y(g(x) - eps)}`)].join(" ")} fill="var(--success)" opacity={0.15} />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(g(x))}`).join(" ")} fill="none" stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" />
            <polyline points={xs.map((x) => `${s.x(x)},${s.y(g(x) + saw(x))}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1} />
          </>
        )}
      </Plot>
      <Readout>
        {`The sawtooth has height ε/2 = ${fmt(eps / 2, 3)} and slope ±${fmt(slope, 1)}, so g + sawtooth lies within ε of g. The function g has slope at most about ${fmt(L, 2)}, so on every half-tooth the sum has slope at least ${fmt(slope - L, 1)} in absolute value. Choosing more teeth makes this exceed any n, while staying in the ε-band.`}
      </Readout>
    </Viz>
  );
}
