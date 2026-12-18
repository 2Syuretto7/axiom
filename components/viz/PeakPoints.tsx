"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { Plot, fmt } from "./plot";

type Key = "sin" | "alt" | "frac";
const S: Record<Key, { name: string; a: (n: number) => number }> = {
  sin: { name: "sin n", a: (n) => Math.sin(n) },
  alt: { name: "(−1)ⁿ(1 + 1/n)", a: (n) => (n % 2 ? -1 : 1) * (1 + 1 / n) },
  frac: { name: "fractional part of n√2", a: (n) => n * Math.SQRT2 - Math.floor(n * Math.SQRT2) },
};
const N = 60;

/** Every sequence has a monotone subsequence: the peaks (terms at least as large as all later ones) form a nonincreasing one; if there are finitely many, an increasing one can be built after the last peak. */
export function PeakPoints() {
  const [key, setKey] = useState<Key>("sin");
  const { name, a } = S[key];
  // Look ahead far past N so that "peak" is judged against many later terms.
  const vals = Array.from({ length: 4 * N }, (_, i) => a(i + 1));
  const peaks: number[] = [];
  for (let i = 0; i < N; i++) {
    let peak = true;
    for (let j = i + 1; j < vals.length; j++) if (vals[j] > vals[i]) { peak = false; break; }
    if (peak) peaks.push(i);
  }
  let sub: number[] = peaks;
  let kind = "nonincreasing, made of peaks";
  if (peaks.length < 3) {
    // Finitely many peaks: after the last one, every term is exceeded later, so climb.
    sub = [];
    let i = peaks.length ? peaks[peaks.length - 1] + 1 : 0;
    while (i < N) {
      sub.push(i);
      let j = i + 1;
      while (j < vals.length && vals[j] <= vals[i]) j++;
      i = j;
    }
    kind = "increasing, built after the last peak";
  }
  const lo = Math.min(...vals.slice(0, N)) - 0.15;
  const hi = Math.max(...vals.slice(0, N)) + 0.15;
  return (
    <Viz label="Peaks and monotone subsequences">
      <Controls>
        <Choice label="aₙ" value={key} onChange={setKey} options={(Object.keys(S) as Key[]).map((k) => ({ value: k, label: S[k].name }))} />
      </Controls>
      <Plot xmin={0} xmax={N + 1} ymin={lo} ymax={hi} width={480} height={240} label={`The first ${N} terms of ${name}, with a monotone subsequence of ${sub.length} terms highlighted.`}>
        {(s) => (
          <>
            {vals.slice(0, N).map((v, i) => (
              <circle key={i} cx={s.x(i + 1)} cy={s.y(v)} r={2.5} fill="currentColor" opacity={0.45} />
            ))}
            <path d={sub.map((i, k) => `${k ? "L" : "M"} ${s.x(i + 1)} ${s.y(vals[i])}`).join(" ")} fill="none" stroke="var(--link)" strokeWidth={1.5} />
            {sub.map((i) => (
              <circle key={`s${i}`} cx={s.x(i + 1)} cy={s.y(vals[i])} r={4} fill="var(--link)" />
            ))}
          </>
        )}
      </Plot>
      <p className="mono-line">
        peaks among the first {N} terms: {peaks.length} · subsequence ({kind}): {sub.slice(0, 6).map((i) => fmt(vals[i], 3)).join(", ")}
        {sub.length > 6 ? ", …" : ""}
      </p>
      <Readout>
        {peaks.length >= 3
          ? "A peak is a term at least as large as every later term. Each peak is at least as large as the next one, so infinitely many peaks give a nonincreasing subsequence."
          : "With only finitely many peaks, every term after the last one is beaten by some later term, so we can keep climbing: an increasing subsequence. Either way a bounded sequence has a monotone, hence convergent, subsequence."}
      </Readout>
    </Viz>
  );
}
