"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { binomialPmf, poissonPmf, rng } from "./prob";

type Kind = "bin" | "birthday";

/** Blitzstein and Hwang, sections 4.7 and 4.8: many rare events, nearly independent, give a count that is nearly Poisson. */
export function PoissonLimit() {
  const [kind, setKind] = useState<Kind>("bin");
  const [l, setL] = useState(3);
  const [e, setE] = useState(3);
  const [m, setM] = useState(23);
  const n = 5 * 2 ** e;
  const p = Math.min(1, l / n);
  const lam = kind === "bin" ? n * p : (m * (m - 1)) / 2 / 365;
  const top = Math.max(6, Math.ceil(lam + 4 * Math.sqrt(lam) + 1));
  const u = rng(m);
  const count = new Array<number>(top + 1).fill(0);
  const trials = 4000;
  if (kind === "birthday")
    for (let t = 0; t < trials; t++) {
      const days = new Map<number, number>();
      let pairs = 0;
      for (let i = 0; i < m; i++) {
        const d = Math.floor(u() * 365);
        const c = days.get(d) ?? 0;
        pairs += c;
        days.set(d, c + 1);
      }
      count[Math.min(top, pairs)]++;
    }
  const bars = Array.from({ length: top + 1 }, (_, k) => ({ x: k, h: kind === "bin" ? binomialPmf(n, p, k) : count[k] / trials, h2: poissonPmf(lam, k) }));
  return (
    <Viz label="rare events and the Poisson distribution">
      <Controls>
        <Choice
          label="situation"
          value={kind}
          onChange={setKind}
          options={[
            { value: "bin", label: "n trials with p = λ/n" },
            { value: "birthday", label: "pairs sharing a birthday" },
          ]}
        />
      </Controls>
      <Controls>
        {kind === "bin" ? (
          <>
            <Stepper label="λ" value={l} min={1} max={5} onChange={setL} />
            <Stepper label="n" value={e} min={0} max={9} onChange={setE} format={(v) => String(5 * 2 ** v)} />
          </>
        ) : (
          <Stepper label="people" value={m} min={5} max={60} onChange={setM} />
        )}
      </Controls>
      <Bars bars={bars} label="Distribution of the count, with Poisson probabilities as dots" />
      <Readout>
        Bars: {kind === "bin" ? `Bin(${n}, ${p.toPrecision(3)})` : `the number of pairs with the same birthday in ${trials.toLocaleString("en-IN")} simulated rooms of ${m} people`}. Dots: Pois({lam.toFixed(3)}). P(count = 0) is {bars[0].h.toFixed(4)} against {bars[0].h2.toFixed(4)} from the Poisson.
      </Readout>
    </Viz>
  );
}
