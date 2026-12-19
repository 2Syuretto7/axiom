"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const fmt = (n: number, d = 3) => String(Math.round(n * 10 ** d) / 10 ** d);
const YEARS = 60;

/** Lay 5.6 (the spotted owl stage-matrix model, examples 7 and 8): the juvenile survival entry decides whether the largest eigenvalue of [0 0 .33; s 0 0; 0 .71 .94] is above or below 1. */
export function OwlStages() {
  const [search, setSearch] = useState(30);
  const s = 0.6 * (search / 100);
  // Characteristic equation λ³ − .94λ² − .33(.71)s = 0; its one positive root by Newton.
  const f = (l: number) => l ** 3 - 0.94 * l ** 2 - 0.33 * 0.71 * s;
  const df = (l: number) => 3 * l ** 2 - 1.88 * l;
  let lam = 1.2;
  for (let i = 0; i < 40; i++) lam -= f(lam) / df(lam);
  const v = [0.33 / lam, (0.33 * s) / lam ** 2, 1];
  const ratio = (x: number) => (31 * x).toFixed(1);

  const xs: number[][] = [[0, 0, 100]];
  for (let k = 0; k < YEARS; k++) {
    const [j, sa, a] = xs[k];
    xs.push([0.33 * a, s * j, 0.71 * sa + 0.94 * a]);
  }
  const totals = xs.map((x) => x[0] + x[1] + x[2]);
  const top = Math.max(...totals) * 1.08;

  return (
    <Viz label="Will the spotted owls survive?">
      <Controls>
        <Stepper
          label="juveniles surviving the search (%)"
          value={search}
          min={10}
          max={60}
          step={1}
          onChange={setSearch}
        />
      </Controls>
      <p className="mono-line">
        A = [0 0 .33; {fmt(s)} 0 0; 0 .71 .94] acting on (juveniles, subadults,
        adults)
      </p>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <Plot
          xmin={-2}
          xmax={YEARS + 2}
          ymin={-top * 0.04}
          ymax={top}
          width={520}
          height={280}
          label={`total female owls over ${YEARS} years, starting from 100 adults (scaled)`}
        >
          {(sc) => (
            <>
              <line
                x1={sc.x(0)}
                x2={sc.x(YEARS)}
                y1={sc.y(totals[0])}
                y2={sc.y(totals[0])}
                stroke="currentColor"
                strokeDasharray="5 4"
                opacity={0.4}
              />
              <polyline
                points={totals.map((t, k) => `${sc.x(k)},${sc.y(t)}`).join(" ")}
                fill="none"
                stroke={lam >= 1 ? "var(--success)" : "var(--error)"}
                strokeWidth={2}
              />
            </>
          )}
        </Plot>
      </div>
      <Readout>
        Juvenile survival entry = .6 × {search}% = {fmt(s)}. Largest eigenvalue
        λ1 = {fmt(lam)}, so in the long run the population is multiplied by
        about {fmt(lam)} a year and {lam >= 1 ? "grows" : "dies out"}. The other
        two eigenvalues are complex and smaller than 1 in size. Eigenvector for
        λ1: about {ratio(v[0])} juveniles and {ratio(v[1])} subadults for every
        31 adults. Total after {YEARS} years, from 100 adults:{" "}
        {fmt(totals[YEARS], 1)}. The dashed line marks 100.
      </Readout>
    </Viz>
  );
}
