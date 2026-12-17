"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const W = 560;

export function FractionBar({ m: m0 = "3", n: n0 = "4", refine = "" }: Record<string, string>) {
  const [m, setM] = useState(Number(m0));
  const [n, setN] = useState(Number(n0));
  const [k, setK] = useState(1);
  const parts = n * k;
  const shaded = m * k;
  const bars = Math.max(1, Math.ceil(shaded / parts));
  const g = gcd(m, n);
  const x = (v: number) => 20 + (v / 2) * (W - 40);

  return (
    <Viz>
      <Controls>
        <Stepper label="Top" value={m} min={0} max={2 * n} onChange={setM} />
        <Stepper label="Bottom" value={n} min={1} max={12} onChange={(v) => { setN(v); setM(Math.min(m, 2 * v)); }} />
        {refine ? <Stepper label="Cut each piece into" value={k} min={1} max={5} onChange={setK} /> : null}
      </Controls>
      <svg viewBox={`0 0 ${W} ${bars * 46 + 70}`} role="img" aria-label={`${m} out of ${n} equal parts shaded`}>
        {Array.from({ length: bars }, (_, bar) =>
          Array.from({ length: parts }, (_, i) => {
            const idx = bar * parts + i;
            const w = (W - 40) / 2 / parts;
            return (
              <rect
                key={`${bar}-${i}`}
                x={20 + i * w}
                y={bar * 46}
                width={w}
                height={36}
                fill={idx < shaded ? "var(--link)" : "var(--canvas)"}
                stroke={i % k === 0 ? "currentColor" : "currentColor"}
                strokeOpacity={i % k === 0 ? 0.8 : 0.3}
              />
            );
          }),
        )}
        <g transform={`translate(0 ${bars * 46 + 16})`}>
          <line x1={x(0)} x2={x(2)} y1={20} y2={20} stroke="currentColor" opacity={0.5} />
          {Array.from({ length: 2 * parts + 1 }, (_, i) => (
            <line key={i} x1={x(i / parts)} x2={x(i / parts)} y1={i % parts === 0 ? 12 : 16} y2={i % parts === 0 ? 28 : 24} stroke="currentColor" opacity={i % parts === 0 ? 0.9 : 0.35} />
          ))}
          {[0, 1, 2].map((v) => (
            <text key={v} x={x(v)} y={46} fontSize={13} textAnchor="middle" fill="currentColor" opacity={0.75}>
              {v}
            </text>
          ))}
          <circle cx={x(m / n)} cy={20} r={6} fill="var(--link)" />
        </g>
      </svg>
      <p className="mono-line">
        {m}/{n}
        {k > 1 ? <> = <span className="hot">{shaded}/{parts}</span></> : null}
        {g > 1 && k === 1 ? <> = {m / g}/{n / g}</> : null}
      </p>
      <Readout>
        {k > 1
          ? `Cutting every piece into ${k} gives ${parts} smaller pieces, and ${shaded} of them are shaded. The shaded amount, and the point on the line, did not move.`
          : m > n
            ? `${m} pieces of size 1/${n} is more than one whole: ${Math.floor(m / n)} whole${Math.floor(m / n) > 1 ? "s" : ""} and ${m % n}/${n}.`
            : `${m} pieces, each 1/${n} of the whole. On the line, ${m}/${n} sits ${m} steps of size 1/${n} to the right of 0.`}
      </Readout>
    </Viz>
  );
}
