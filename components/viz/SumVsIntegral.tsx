"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

/** □_n = Σ k² as a staircase of bars against the area n³/3 under x²; the gap is E_n = n(n+1)/2 − n/3. */
export function SumVsIntegral() {
  const [n, setN] = useState(5);
  const sq = (n * (n + 1) * (2 * n + 1)) / 6;
  const integral = n ** 3 / 3;
  const err = sq - integral;
  const pts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = (n * i) / 100;
    pts.push(`${x},${x * x}`);
  }
  return (
    <Viz label="a sum against an integral">
      <Controls>
        <Stepper label="n" value={n} min={1} max={12} onChange={setN} />
      </Controls>
      <Plot xmin={-0.3} xmax={n + 0.5} ymin={-n * n * 0.05} ymax={n * n * 1.1} width={520} height={320} label={`bars of height k squared for k up to ${n} and the curve y = x squared`}>
        {(sc) => (
          <g>
            {Array.from({ length: n }, (_, i) => i + 1).map((k) => (
              <rect
                key={k}
                x={sc.x(k - 1)}
                y={sc.y(k * k)}
                width={sc.x(k) - sc.x(k - 1)}
                height={sc.y(0) - sc.y(k * k)}
                fill="var(--link)"
                fillOpacity={0.18}
                stroke="currentColor"
                strokeOpacity={0.5}
              />
            ))}
            <polyline
              points={pts
                .map((p) => {
                  const [x, y] = p.split(",").map(Number);
                  return `${sc.x(x)},${sc.y(y)}`;
                })
                .join(" ")}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
            />
          </g>
        )}
      </Plot>
      <Readout>
        {`The bars have total area □${n} = 1 + 4 + … + ${n * n} = ${sq}. The area under y = x² from 0 to ${n} is ${n}³/3 = ${integral.toFixed(3)}. The slivers above the curve add up to E${n} = ${err.toFixed(3)}, and the lesson's formula n(n+1)/2 − n/3 gives ${((n * (n + 1)) / 2 - n / 3).toFixed(3)}.`}
      </Readout>
    </Viz>
  );
}
