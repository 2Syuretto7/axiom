"use client";

import { useMemo, useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot } from "./plot";

const SIZES = [100, 1000, 10000, 100000, 1000000];
const SAMPLES = 400;

/** li(x) = ∫₀ˣ du/log u (principal value), by Ramanujan's rapidly convergent series. */
function li(x: number) {
  const L = Math.log(x);
  let sum = 0;
  let term = 1; // (log x)^n / (n! 2^(n-1))
  let inner = 0; // Σ_{k ≤ (n-1)/2} 1/(2k+1)
  for (let n = 1; n <= 120; n++) {
    term = n === 1 ? L : (term * L) / (2 * n);
    if (n % 2 === 1) inner += 1 / n;
    sum += (n % 2 === 1 ? 1 : -1) * term * inner;
  }
  return 0.5772156649015329 + Math.log(L) + Math.sqrt(x) * sum;
}

function primeCounts(N: number) {
  const composite = new Uint8Array(N + 1);
  const pi = new Uint32Array(N + 1);
  let count = 0;
  for (let n = 2; n <= N; n++) {
    if (!composite[n]) {
      count++;
      for (let m = n * n; m <= N; m += n) composite[m] = 1;
    }
    pi[n] = count;
  }
  return pi;
}

/** π(x) against x/log x and li(x): Gauss's guess, Legendre's, and the prime number theorem. */
export function PrimeCounting() {
  const [i, setI] = useState(2);
  const [view, setView] = useState<"counts" | "ratios">("counts");
  const N = SIZES[i];
  const pi = useMemo(() => primeCounts(N), [N]);
  const xs = Array.from({ length: SAMPLES }, (_, k) => Math.max(3, Math.round(((k + 1) / SAMPLES) * N)));
  const top = li(N) * 1.08;
  // map x ∈ [0, N] to [0, 20], counts ∈ [0, top] to [0, 20]
  const X = (x: number) => (20 * x) / N;
  const Y = (c: number) => (20 * c) / top;
  const line = (f: (x: number) => number, sc: { x: (v: number) => number; y: (v: number) => number }) =>
    xs.map((x) => `${sc.x(X(x)).toFixed(1)},${sc.y(Y(f(x))).toFixed(1)}`).join(" ");
  const start = Math.max(10, Math.round(N / 50));
  const rxs = xs.filter((x) => x >= start);
  const R = (x: number) => (20 * (x - start)) / (N - start);
  const rline = (f: (x: number) => number, sc: { x: (v: number) => number; y: (v: number) => number }) =>
    rxs.map((x) => `${sc.x(R(x)).toFixed(1)},${sc.y(f(x)).toFixed(1)}`).join(" ");
  const p = pi[N];
  const gauss = N / Math.log(N);
  const L = li(N);
  return (
    <Viz label="the prime counting function">
      <Controls>
        <Stepper label="x up to" value={i} min={0} max={SIZES.length - 1} onChange={setI} format={(v) => SIZES[v].toLocaleString("en-IN")} />
        <Choice
          label="view"
          value={view}
          options={[
            { value: "counts", label: "counts" },
            { value: "ratios", label: "ratios" },
          ]}
          onChange={setView}
        />
      </Controls>
      {view === "counts" ? (
        <Plot xmin={0} xmax={20} ymin={0} ymax={20} label="pi(x), x/log x and li(x)">
          {(sc) => (
            <g fill="none" strokeWidth={1.8}>
              <polyline points={line((x) => li(x) - 1.045, sc)} stroke="currentColor" opacity={0.45} strokeDasharray="5 4" />
              <polyline points={line((x) => x / Math.log(x), sc)} stroke="currentColor" opacity={0.75} />
              <polyline points={line((x) => pi[x], sc)} stroke="var(--link)" />
            </g>
          )}
        </Plot>
      ) : (
        <Plot xmin={0} xmax={20} ymin={0.8} ymax={1.4} label="pi(x) divided by x/log x and by li(x)">
          {(sc) => (
            <g fill="none" strokeWidth={1.8}>
              <polyline points={rline((x) => (pi[x] * Math.log(x)) / x, sc)} stroke="currentColor" opacity={0.75} />
              <polyline points={rline((x) => pi[x] / li(x), sc)} stroke="var(--link)" />
            </g>
          )}
        </Plot>
      )}
      <p className="mono-line">
        {view === "counts"
          ? "blue: π(x)   solid: x/log x   dashed: Li(x) = ∫₂ˣ du/log u"
          : `from x = ${start}: solid π(x)/(x/log x), blue π(x)/li(x); the line y = 1 is the prime number theorem`}
      </p>
      <table className="viz-table viz-table-tight">
        <thead>
          <tr>
            <th>x</th>
            <th>π(x)</th>
            <th>x/log x</th>
            <th>x/(log x − 1)</th>
            <th>li(x)</th>
          </tr>
        </thead>
        <tbody>
          {SIZES.filter((s) => s <= N).map((s) => (
            <tr key={s}>
              <td>{s.toLocaleString("en-IN")}</td>
              <td className="hot">{pi[s]}</td>
              <td>{Math.round(s / Math.log(s))}</td>
              <td>{Math.round(s / (Math.log(s) - 1))}</td>
              <td>{Math.round(li(s))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Readout>
        {`Up to ${N.toLocaleString("en-IN")} there are ${p} primes. x/log x gives ${Math.round(gauss)}, short by ${(100 * (1 - gauss / p)).toFixed(1)}%, and the ratio ${(p / gauss).toFixed(3)} creeps down towards 1 only slowly. Gauss's li(x) gives ${Math.round(L)}, off by ${Math.round(L - p)}, an error of ${((100 * (L - p)) / p).toFixed(2)}%.`}
      </Readout>
    </Viz>
  );
}
