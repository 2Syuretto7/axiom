"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const SIZES = [30, 60, 120, 250, 500];

function sigmaTable(N: number) {
  const s = new Array<number>(N + 1).fill(0);
  for (let d = 1; d <= N; d++) for (let m = d; m <= N; m += d) s[m] += d;
  return s;
}

/** σ(n)/n for n ≤ N: deficient numbers fall below the line at 2, abundant ones rise above it, and the perfect numbers sit exactly on it. */
export function AbundancyPlot() {
  const [i, setI] = useState(2);
  const [h, setH] = useState(28);
  const N = SIZES[i];
  const s = sigmaTable(N);
  const H = Math.min(h, N);
  const pts = Array.from({ length: N }, (_, k) => k + 1).map((n) => ({ n, r: s[n] / n }));
  const perfect = pts.filter((p) => s[p.n] === 2 * p.n).map((p) => p.n);
  const abundant = pts.filter((p) => s[p.n] > 2 * p.n);
  const oddAbundant = abundant.filter((p) => p.n % 2 === 1).map((p) => p.n);
  const ymax = Math.ceil(Math.max(...pts.map((p) => p.r)) + 0.2);
  const divisors = Array.from({ length: H }, (_, k) => k + 1).filter((d) => H % d === 0 && d < H);
  return (
    <Viz label="deficient, perfect and abundant numbers">
      <Controls>
        <Stepper label="up to" value={i} min={0} max={SIZES.length - 1} onChange={setI} format={(v) => String(SIZES[v])} />
        <Stepper label="n" value={H} min={1} max={N} onChange={setH} />
      </Controls>
      <Plot xmin={0} xmax={N} ymin={0} ymax={ymax} label="sigma(n)/n against n">
        {(sc) => (
          <g>
            <line x1={sc.x(0)} x2={sc.x(N)} y1={sc.y(2)} y2={sc.y(2)} stroke="var(--link)" strokeDasharray="4 3" />
            {pts.map((p) => (
              <circle
                key={p.n}
                cx={sc.x(p.n)}
                cy={sc.y(p.r)}
                r={p.n === H ? 4.5 : s[p.n] === 2 * p.n ? 3.5 : 1.8}
                fill={p.n === H || s[p.n] === 2 * p.n ? "var(--link)" : "currentColor"}
                opacity={p.n === H || s[p.n] === 2 * p.n ? 1 : 0.55}
              />
            ))}
          </g>
        )}
      </Plot>
      <p className="mono-line">
        n = {H}: proper divisors {divisors.join(" + ") || "none"} = {s[H] - H}; σ(n)/n = {(s[H] / H).toFixed(3)}
      </p>
      <Readout>
        {`${H} is ${s[H] === 2 * H ? "perfect" : s[H] > 2 * H ? "abundant" : "deficient"}: its proper divisors add up to ${s[H] - H}, ${s[H] === 2 * H ? "exactly" : s[H] > 2 * H ? "more than" : "less than"} ${H}. Up to ${N} there are ${abundant.length} abundant numbers${oddAbundant.length ? `, of which only ${oddAbundant.join(", ")} ${oddAbundant.length === 1 ? "is" : "are"} odd` : ", all even"}, and the perfect numbers are ${perfect.join(", ")}.`}
      </Readout>
    </Viz>
  );
}
