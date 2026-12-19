"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

/** Order in which people 1..n are eliminated when every q-th person is removed. */
function order(n: number, q: number): number[] {
  const alive = Array.from({ length: n }, (_, i) => i + 1);
  const out: number[] = [];
  let pos = 0;
  while (alive.length > 0) {
    pos = (pos + q - 1) % alive.length;
    out.push(alive[pos]);
    alive.splice(pos, 1);
    if (alive.length) pos %= alive.length;
  }
  return out;
}

/** The Josephus problem: n people in a circle, every q-th one removed; the survivor J(n). */
export function Josephus() {
  const [n, setN] = useState(10);
  const [q, setQ] = useState(2);
  const [k, setK] = useState(0);
  const seq = order(n, q);
  const gone = new Set(seq.slice(0, k));
  const survivor = seq[n - 1];
  const S = 340;
  const R = 140;
  const set = (f: (v: number) => void) => (v: number) => {
    f(v);
    setK(0);
  };
  const bits = n.toString(2);
  const rotated = parseInt(bits.length > 1 ? bits.slice(1) + bits[0] : bits, 2).toString(2);
  const m = 2 ** (bits.length - 1);
  const last = k > 0 ? seq[k - 1] : null;
  return (
    <Viz label="the Josephus problem">
      <Controls>
        <Stepper label="people n" value={n} min={1} max={41} onChange={set(setN)} />
        <Stepper label="every q-th" value={q} min={2} max={5} onChange={set(setQ)} />
        <button type="button" className="viz-button" disabled={k >= n - 1} onClick={() => setK(k + 1)}>
          Next removal
        </button>
        <button type="button" className="viz-button" disabled={k >= n - 1} onClick={() => setK(n - 1)}>
          Run to the end
        </button>
        <button type="button" className="viz-button" onClick={() => setK(0)}>
          Restart
        </button>
      </Controls>
      <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`${n} people in a circle, ${k} removed`} style={{ width: "100%", maxWidth: S }}>
        {Array.from({ length: n }, (_, i) => {
          const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
          const x = S / 2 + R * Math.cos(a);
          const y = S / 2 + R * Math.sin(a);
          const p = i + 1;
          const out = gone.has(p);
          const isLast = p === last;
          const won = k === n - 1 && p === survivor;
          return (
            <g key={p}>
              <circle
                cx={x}
                cy={y}
                r={n > 24 ? 10 : 14}
                fill={won ? "var(--link)" : isLast ? "currentColor" : "none"}
                fillOpacity={won ? 0.6 : isLast ? 0.25 : 0}
                stroke="currentColor"
                strokeOpacity={out ? 0.2 : 0.9}
                strokeDasharray={out ? "2 3" : undefined}
              />
              <text x={x} y={y + 4} fontSize={n > 24 ? 9 : 11} textAnchor="middle" fill="currentColor" opacity={out ? 0.3 : 1}>
                {p}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mono-line">Removed in order: {seq.slice(0, k).join(", ") || "none yet"}</p>
      <Readout>
        {`${k === n - 1 ? `Person ${survivor} survives.` : last ? `Person ${last} was just removed; ${n - k} remain.` : `${n} people; counting starts at person 1.`}${
          q === 2
            ? ` With every second person removed, J(${n}) = ${survivor}. Write n = 2^m + l: ${n} = ${m} + ${n - m}, so J(n) = 2l + 1 = ${2 * (n - m) + 1}. In binary n = ${bits} and J(n) = ${rotated}: the leading 1 has moved to the end (and any leading zeros drop off).`
            : ` With every ${q}th person removed the survivor is ${survivor}; for q > 2 there is a recurrence but no formula as tidy as the binary one.`
        }`}
      </Readout>
    </Viz>
  );
}
