"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const NS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];

/** Lovász 5.3 and Rosen 7.4: the fraction of heads in n tosses, with the exact tail and two bounds for it. */
export function CoinLaw() {
  const [ni, setNi] = useState(5);
  const [eps, setEps] = useState(5); // per cent
  const n = NS[ni];
  const m = n / 2;
  const e = eps / 100;
  const t = n * e;
  // log k! by cumulative sums
  const lf = new Float64Array(n + 1);
  for (let k = 1; k <= n; k++) lf[k] = lf[k - 1] + Math.log(k);
  const logP = (k: number) => lf[n] - lf[k] - lf[n - k] - n * Math.LN2;
  let outside = 0;
  for (let k = 0; k <= n; k++) if (k < m - t || k > m + t) outside += Math.exp(logP(k));
  const cheb = Math.min(1, 1 / (4 * n * e * e));
  const lov = Math.exp((-t * t) / (m + t));
  const W = 480;
  const H = 150;
  const x0 = 0.3;
  const x1 = 0.7;
  const X = (f: number) => ((f - x0) / (x1 - x0)) * W;
  const sd = Math.sqrt(n) / 2;
  const peak = Math.exp(logP(Math.floor(m))) * n;
  const pts: string[] = [];
  const kStart = Math.max(0, Math.ceil(n * x0));
  const kEnd = Math.min(n, Math.floor(n * x1));
  const stride = Math.max(1, Math.floor((kEnd - kStart) / 400));
  for (let k = kStart; k <= kEnd; k += stride) pts.push(`${X(k / n)},${H - ((Math.exp(logP(k)) * n) / peak) * (H - 10)}`);
  const fmt = (p: number) => (p < 1e-4 ? p.toExponential(2) : p.toFixed(4));
  return (
    <Viz label="the law of large numbers for coins">
      <Controls>
        <Stepper label="tosses n" value={ni} min={0} max={NS.length - 1} onChange={setNi} format={(v) => NS[v].toLocaleString("en-IN")} />
        <Stepper label="ε" value={eps} min={1} max={20} onChange={setEps} format={(v) => `${v}%`} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H + 18}`} style={{ width: "100%", maxWidth: W, display: "block", margin: "0 auto" }}>
        <rect x={X(0.5 - e)} y={0} width={X(0.5 + e) - X(0.5 - e)} height={H} fill="var(--link)" opacity={0.12} />
        <polyline points={pts.join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
        {[0.3, 0.4, 0.5, 0.6, 0.7].map((f) => (
          <text key={f} x={X(f)} y={H + 14} fontSize={11} textAnchor="middle" fill="currentColor">
            {f.toFixed(1)}
          </text>
        ))}
      </svg>
      <Readout>
        {`The curve is the distribution of the fraction of heads (scaled to the same height each time); the shaded band is 50% ± ${eps}%. The probability of falling outside it is exactly ${fmt(outside)}. Chebyshev's inequality bounds it by 1/(4nε²) = ${fmt(cheb)}, and Lovász's Theorem 5.3.2 by e^(−t²/(m+t)) = ${fmt(lov)} with m = n/2, t = nε. The standard deviation of the fraction is 1/(2√n) = ${(sd / n).toFixed(4)}, so the band shrinks around 1/2 as n grows.`}
      </Readout>
    </Viz>
  );
}
