"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Chart } from "./Chart";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { binomialPmf } from "./prob";

type Kind = "bin" | "unif" | "max";

/** Blitzstein and Hwang, section 3.6: the CDF of a discrete random variable climbs a stair whose steps are the PMF. */
export function PmfCdf() {
  const [kind, setKind] = useState<Kind>("bin");
  const [half, setHalf] = useState(5);
  const N = kind === "bin" ? 4 : 6;
  const lo = kind === "bin" ? 0 : 1;
  const pmf = (k: number) => (k < lo || k > N ? 0 : kind === "bin" ? binomialPmf(4, 0.5, k) : kind === "unif" ? 1 / 6 : (2 * k - 1) / 36);
  const cdf = (x: number) => {
    let s = 0;
    for (let k = lo; k <= Math.min(N, Math.floor(x + 1e-9)); k++) s += pmf(k);
    return s;
  };
  const x = half / 2;
  const isValue = half % 2 === 0;
  const ks = Array.from({ length: 8 }, (_, k) => k);
  return (
    <Viz label="a PMF and its CDF">
      <Controls>
        <Choice
          label="distribution"
          value={kind}
          onChange={setKind}
          options={[
            { value: "bin", label: "heads in 4 tosses" },
            { value: "unif", label: "one die" },
            { value: "max", label: "larger of two dice" },
          ]}
        />
        <Stepper label="x" value={half} min={-1} max={14} onChange={setHalf} format={(v) => (v / 2).toFixed(1)} />
      </Controls>
      <Bars bars={ks.map((k) => ({ x: k, h: pmf(k), hot: k <= x }))} label="Probability mass function" height={130} />
      <Chart x={[-0.5, 7.5]} y={[0, 1]} label="Cumulative distribution function" height={190}>
        {(s) => (
          <>
            {ks.map((k) => (
              <g key={k}>
                <line x1={s.x(k)} x2={s.x(k + 1)} y1={s.y(cdf(k))} y2={s.y(cdf(k))} stroke="var(--link)" strokeWidth={2.5} />
                {pmf(k) > 0 ? <circle cx={s.x(k)} cy={s.y(cdf(k))} r={4} fill="var(--link)" /> : null}
                {pmf(k) > 0 ? <circle cx={s.x(k)} cy={s.y(cdf(k - 1))} r={4} fill="var(--canvas)" stroke="var(--link)" /> : null}
              </g>
            ))}
            <line x1={s.x(-0.5)} x2={s.x(0)} y1={s.y(0)} y2={s.y(0)} stroke="var(--link)" strokeWidth={2.5} />
            <line x1={s.x(x)} x2={s.x(x)} y1={s.y(0)} y2={s.y(cdf(x))} stroke="var(--error)" strokeWidth={1.5} strokeDasharray="4 3" />
            <circle cx={s.x(x)} cy={s.y(cdf(x))} r={5} fill="var(--error)" />
          </>
        )}
      </Chart>
      <Readout>
        F({x.toFixed(1)}) = P(X ≤ {x.toFixed(1)}) = {cdf(x).toFixed(4)}, the total of the red bars. {isValue && pmf(x) > 0 ? `At ${x} the stair jumps by P(X = ${x}) = ${pmf(x).toFixed(4)}.` : "There is no jump here, since X never takes this value, but F is defined all the same."}
      </Readout>
    </Viz>
  );
}
