"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

type Pair = { f: string; g: string; r: (x: number) => number; limit: string };

const PAIRS: Record<string, Pair> = {
  a: { f: "x² + 2x + 1", g: "x²", r: (x) => (x * x + 2 * x + 1) / (x * x), limit: "tends to 1, so f is O(g) and g is O(f)" },
  b: { f: "7x²", g: "x³", r: (x) => 7 / x, limit: "tends to 0, so f is O(g) but g is not O(f)" },
  c: { f: "x²", g: "x", r: (x) => x, limit: "grows without bound, so f is not O(g)" },
  d: { f: "x lg x", g: "x²", r: (x) => Math.log2(x) / x, limit: "tends to 0" },
  e: { f: "x³", g: "2ˣ", r: (x) => x ** 3 / 2 ** x, limit: "rises to about 4 near x = 4.3 and then tends to 0" },
};

/** f is O(g) with witnesses C and k when |f(x)/g(x)| ≤ C for all x > k: the ratio must stay under a line. */
export function BigOWitness() {
  const [p, setP] = useState("a");
  const [C, setC] = useState(2);
  const [k, setK] = useState(1);
  const pair = PAIRS[p];
  let fail: number | null = null;
  for (let x = k + 0.01; x <= 1e4 && fail === null; x += x < 100 ? 0.01 : 1) if (Math.abs(pair.r(x)) > C + 1e-12) fail = x;
  return (
    <Viz label="witnesses for big-O">
      <Controls>
        <Choice
          label="pair"
          value={p}
          onChange={setP}
          options={Object.entries(PAIRS).map(([v, q]) => ({ value: v, label: `${q.f} against ${q.g}` }))}
        />
        <Stepper label="C" value={C} min={0.5} max={10} step={0.5} onChange={setC} format={(v) => v.toFixed(1)} />
        <Stepper label="k" value={k} min={0} max={30} onChange={setK} />
      </Controls>
      <Plot xmin={-1} xmax={31} ymin={-0.5} ymax={10.5} width={520} height={300} label={`the ratio f over g for f = ${pair.f}, g = ${pair.g}, with the line y = ${C} and x = ${k}`}>
        {(sc) => {
          const pts: string[] = [];
          for (let i = 1; i <= 600; i++) {
            const x = (30 * i) / 600;
            const y = Math.min(pair.r(x), 11);
            pts.push(`${sc.x(x)},${sc.y(y)}`);
          }
          return (
            <g>
              <rect x={sc.x(k)} y={sc.y(10.5)} width={sc.x(31) - sc.x(k)} height={sc.y(C) - sc.y(10.5)} fill="var(--error)" fillOpacity={0.06} />
              <line x1={sc.x(k)} x2={sc.x(k)} y1={sc.y(-0.5)} y2={sc.y(10.5)} stroke="currentColor" strokeDasharray="4 4" opacity={0.6} />
              <line x1={sc.x(-1)} x2={sc.x(31)} y1={sc.y(C)} y2={sc.y(C)} stroke="var(--link)" strokeWidth={2} />
              <polyline points={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth={2} />
            </g>
          );
        }}
      </Plot>
      <Readout>
        {`The curve is f(x)/g(x) for f(x) = ${pair.f} and g(x) = ${pair.g}; it ${pair.limit}. ` +
          (fail === null
            ? `With C = ${C} and k = ${k}, |f(x)| ≤ ${C}|g(x)| for every x > ${k} checked: these are witnesses.`
            : `With C = ${C} and k = ${k} the ratio exceeds ${C} at x ≈ ${fail.toFixed(2)}: not witnesses.`)}
      </Readout>
    </Viz>
  );
}
