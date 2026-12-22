"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { binomialPmf, choose } from "./prob";

/** Blitzstein and Hwang, sections 3.4 and 3.9: drawing without replacement (hypergeometric) against drawing with replacement (binomial). */
export function HypergeometricBinomial() {
  const [w, setW] = useState(6);
  const [b, setB] = useState(9);
  const [scale, setScale] = useState(0);
  const [n0, setN] = useState(8);
  const m = 2 ** scale;
  const W = w * m;
  const Bl = b * m;
  const n = Math.min(n0, W + Bl);
  const p = W / (W + Bl);
  const hyper = (k: number) => (choose(W, k) * choose(Bl, n - k)) / choose(W + Bl, n);
  const bars = Array.from({ length: n + 1 }, (_, k) => {
    const h = hyper(k);
    const h2 = binomialPmf(n, p, k);
    return { x: k, h, h2 };
  });
  const gap = bars.reduce((t, q) => t + Math.abs(q.h - q.h2) / 2, 0);
  return (
    <Viz label="with and without replacement">
      <Controls>
        <Stepper label="white balls" value={w} min={1} max={12} onChange={setW} />
        <Stepper label="black balls" value={b} min={1} max={12} onChange={setB} />
        <Stepper label="copies of the urn" value={scale} min={0} max={6} onChange={setScale} format={(v) => `× ${2 ** v}`} />
        <Stepper label="balls drawn" value={n0} min={1} max={15} onChange={setN} />
      </Controls>
      <Bars bars={bars} label="Number of white balls drawn: hypergeometric bars and binomial dots" />
      <Readout>
        From {W} white and {Bl} black balls, {n} are drawn. Bars: without replacement. Dots: with replacement, which is Bin({n}, {p.toFixed(2)}). No event about the number of white balls differs in probability by more than {gap.toFixed(4)} between the two. Pour together more copies of the urn and the
        difference melts away. Draw every ball, and without replacement there is nothing left to chance.
      </Readout>
    </Viz>
  );
}
