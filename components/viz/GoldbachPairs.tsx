"use client";

import { useMemo, useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const MAX = 2000;

/** Goldbach's comet: the number of ways to write each even number 2n ≤ N as p + q with p ≤ q, and the pairs for one chosen number. */
export function GoldbachPairs() {
  const [N, setN] = useState(1000);
  const [pick, setPick] = useState(100);
  const sieve = useMemo(() => {
    const s = new Array<boolean>(MAX + 1).fill(true);
    s[0] = s[1] = false;
    for (let i = 2; i * i <= MAX; i++) if (s[i]) for (let j = i * i; j <= MAX; j += i) s[j] = false;
    return s;
  }, []);
  const count = (m: number) => {
    let c = 0;
    for (let p = 2; p <= m / 2; p++) if (sieve[p] && sieve[m - p]) c++;
    return c;
  };
  const data: { m: number; c: number }[] = [];
  for (let m = 4; m <= N; m += 2) data.push({ m, c: count(m) });
  const cmax = Math.max(...data.map((d) => d.c), 1);
  const W = 420;
  const H = 200;
  const X = (m: number) => 30 + ((m - 4) / (N - 4)) * (W - 40);
  const Y = (c: number) => H - 20 - (c / cmax) * (H - 40);
  const pairs: string[] = [];
  for (let p = 2; p <= pick / 2; p++) if (sieve[p] && sieve[pick - p]) pairs.push(`${p}+${pick - p}`);
  return (
    <Viz label="Goldbach's comet">
      <Controls>
        <Stepper label="Up to" value={N} min={100} max={MAX} step={100} onChange={(v) => { setN(v); setPick(Math.min(pick, v)); }} />
        <Stepper label="2n" value={pick} min={4} max={N} step={2} onChange={setPick} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Number of Goldbach representations of each even number up to ${N}.`} style={{ width: "100%" }}>
        <line x1={30} x2={W - 10} y1={H - 20} y2={H - 20} stroke="currentColor" opacity={0.3} />
        <line x1={30} x2={30} y1={10} y2={H - 20} stroke="currentColor" opacity={0.3} />
        <text x={26} y={Y(cmax) + 4} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.7}>{cmax}</text>
        <text x={26} y={H - 16} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.7}>0</text>
        <text x={W - 10} y={H - 6} fontSize={10} textAnchor="end" fill="currentColor" opacity={0.7}>{N}</text>
        {data.map((d) => (
          <circle key={d.m} cx={X(d.m)} cy={Y(d.c)} r={d.m === pick ? 4 : 1.3} fill={d.m === pick ? "var(--link)" : "currentColor"} opacity={d.m === pick ? 1 : 0.55} />
        ))}
      </svg>
      <p className="mono-line">
        {pick} = <span className="hot">{pairs.length <= 12 ? pairs.join(" = ") : `${pairs.slice(0, 10).join(" = ")} = … (${pairs.length} ways)`}</span>
      </p>
      <Readout>
        {`Every even number from 4 to ${N} has at least one representation; ${pick} has ${pairs.length}. The lowest band of the comet is numbers 2n that are 2 times a prime or a power of 2; numbers divisible by 3, 5 and 7, such as 210, sit high above, because then p and 2n − p avoid those primes together.`}
      </Readout>
    </Viz>
  );
}
