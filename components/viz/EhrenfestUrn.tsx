"use client";

import { useState } from "react";
import { Bars } from "./Bars";
import { Chart } from "./Chart";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { binomialPmf, rng } from "./prob";

/** Blitzstein and Hwang, section 11.4 (Ehrenfest): one ball at random changes its urn. Watch the film forwards or backwards. */
export function EhrenfestUrn() {
  const [M, setM] = useState(20);
  const [n, setN] = useState(60);
  const [eq, setEq] = useState(false);
  const [back, setBack] = useState(false);
  const u = rng(31 + M);
  const path = [eq ? Array.from({ length: M }, () => (u() < 0.5 ? 1 : 0)).reduce((a: number, b) => a + b, 0) : 0];
  for (let i = 0; i < n; i++) path.push(path[i] + (u() < path[i] / M ? -1 : 1));
  const film = (back ? [...path].reverse() : path).slice(-300);
  const count = Array.from({ length: M + 1 }, (_, k) => path.filter((v) => v === k).length / path.length);
  return (
    <Viz label="two urns">
      <Controls>
        <Stepper label="balls" value={M} min={2} max={40} step={2} onChange={setM} />
        <button type="button" className="viz-button" onClick={() => setN(Math.min(20000, n + (n < 300 ? 60 : 1000)))}>
          run on
        </button>
        <button type="button" className="viz-button" onClick={() => setN(60)}>
          60 steps only
        </button>
        <button type="button" className="viz-button" aria-pressed={eq} onClick={() => setEq(!eq)}>
          {eq ? "start with an empty urn" : "start in equilibrium"}
        </button>
        <button type="button" className="viz-button" aria-pressed={back} onClick={() => setBack(!back)}>
          {back ? "film forwards" : "film backwards"}
        </button>
      </Controls>
      <Chart x={[0, film.length - 1]} y={[0, M]} label="Number of balls in the first urn against time" height={200}>
        {(s) => (
          <>
            <line x1={s.x(0)} x2={s.x(film.length - 1)} y1={s.y(M / 2)} y2={s.y(M / 2)} stroke="currentColor" strokeDasharray="4 4" opacity={0.5} />
            <polyline points={film.map((v, i) => `${s.x(i)},${s.y(v)}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.6} />
          </>
        )}
      </Chart>
      <Bars height={160} label="Share of time with k balls in the first urn, and the binomial distribution" bars={count.map((h, k) => ({ x: k, h, h2: binomialPmf(M, 0.5, k) }))} />
      <Readout>
        {n} steps with {M} balls{film.length === 300 ? " (the last 300 are drawn)" : ""}, shown {back ? "backwards" : "forwards"}. Below: the share of the time with k balls in the first urn, and the stationary Bin({M}, ½) as dots. The mean time between two visits to the empty urn is 2^{M} ≈ {(2 ** M).toPrecision(3)} steps.
      </Readout>
    </Viz>
  );
}
