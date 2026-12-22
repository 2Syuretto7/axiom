"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { binomialPmf, poissonPmf } from "./prob";

const LAWS = {
  coin: { label: "heads in 40 fair tosses", top: 40, pmf: (k: number) => binomialPmf(40, 0.5, k), lnM: (t: number) => 40 * Math.log((1 + Math.exp(t)) / 2) },
  poisson: { label: "Poisson with mean 10", top: 40, pmf: (k: number) => poissonPmf(10, k), lnM: (t: number) => 10 * (Math.exp(t) - 1) },
} as const;
type Law = keyof typeof LAWS;

/** Ross and Peköz, section 4.4: the Chernoff bound as importance sampling with an exponentially tilted distribution. */
export function TiltedBound() {
  const [law, setLaw] = useState<Law>("coin");
  const [c, setC] = useState(28);
  const [t20, setT] = useState(6);
  const t = t20 / 20;
  const { top, pmf, lnM } = LAWS[law];
  const ks = Array.from({ length: top + 1 }, (_, k) => k);
  const tilted = (k: number) => pmf(k) * Math.exp(t * k - lnM(t));
  let mean = 0;
  for (let k = 0; k <= 150; k++) mean += k * tilted(k);
  let tail = 0;
  for (let k = c; k <= 90; k++) tail += pmf(k);
  return (
    <Viz label="tilting a distribution">
      <Choice label="distribution" options={(Object.keys(LAWS) as Law[]).map((k) => ({ value: k, label: LAWS[k].label }))} value={law} onChange={setLaw} />
      <Controls>
        <Stepper label="threshold c" value={c} min={20} max={36} step={2} onChange={setC} />
        <Stepper label="tilt t" value={t20} min={0} max={32} format={(v) => (v / 20).toFixed(2)} onChange={setT} />
      </Controls>
      <Bars label="The original distribution, with the tail in red, and the tilted one as dots" width={560} bars={ks.map((k) => ({ x: k, h: pmf(k), h2: tilted(k), hot: k >= c }))} />
      <Readout>
        Bars: the original distribution. Dots: the tilted one, with mean {mean.toFixed(1)}. Bound M(t)·exp(−tc) = {Math.exp(lnM(t) - t * c).toPrecision(3)}; true tail P(X ≥ {c}) = {tail.toPrecision(3)}. The bound is best when the tilted mean is at the threshold.
      </Readout>
    </Viz>
  );
}
