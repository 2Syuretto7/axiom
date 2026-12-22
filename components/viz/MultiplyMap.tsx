"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";
import { type RingKey, ring } from "./rings";
import { r1, tap } from "./gparts";

const KEYS: RingKey[] = ["z7", "z6", "z8", "z9", "f4", "dual", "f9"];

/** Dummit and Foote 7.1, Corollary 3: on a finite set, one-to-one forces onto, so ax = 1 has a solution. */
export function MultiplyMap() {
  const [key, setKey] = useState<RingKey>("z7");
  const [sel, setSel] = useState(3);
  const R = ring(key);
  const a = Math.min(sel, R.n - 1);
  const f = R.mul[a];
  const image = new Set(f);
  const one = image.size === R.n;
  const X = (i: number) => r1(24 + ((i + 0.5) * 432) / R.n);
  const [p, q] = one ? [0, 0] : (() => {
    const y = f.findIndex((v, i) => f.indexOf(v) !== i);
    return [f.indexOf(f[y]), y];
  })();
  const inverse = f.indexOf(R.one);
  return (
    <Viz label="multiplying the whole ring by a">
      <Controls>
        <Choice label="Ring" value={key} onChange={(k) => {
          setKey(k);
          setSel(3);
        }} options={KEYS.map((k) => ({ value: k, label: ring(k).label }))} />
        <Choice label="a" value={String(a)} onChange={(v) => setSel(Number(v))} options={R.names.slice(1).map((n, i) => ({ value: String(i + 1), label: n }))} />
      </Controls>
      <svg viewBox="0 0 480 230" width={480} height={230} role="img" aria-label={`The map x to ${R.names[a]}x on ${R.label}`}>
        {f.map((y, x) => (
          <line key={x} x1={X(x)} y1={50} x2={X(y)} y2={180} stroke={y === R.one ? "var(--success)" : !one && y === f[p] ? "var(--error)" : "currentColor"} strokeOpacity={y === R.one || (!one && y === f[p]) ? 1 : 0.4} strokeWidth={y === R.one || (!one && y === f[p]) ? 2.6 : 1.4} />
        ))}
        {R.names.map((n, i) => (
          <g key={`t${i}`} {...tap(`a = ${n}`, () => i && setSel(i), i === a)}>
            <circle cx={X(i)} cy={42} r={17} fill="var(--canvas)" stroke={i === a ? "var(--link)" : "currentColor"} strokeWidth={i === a ? 2.6 : 1.2} />
            <text x={X(i)} y={46} textAnchor="middle" fontSize={12} fill="currentColor">
              {n}
            </text>
          </g>
        ))}
        {R.names.map((n, i) => (
          <g key={`b${i}`} opacity={image.has(i) ? 1 : 0.35}>
            <circle cx={X(i)} cy={188} r={17} fill="var(--canvas)" stroke={i === R.one ? "var(--success)" : "currentColor"} strokeWidth={i === R.one ? 2.6 : 1.2} strokeDasharray={image.has(i) ? undefined : "3 3"} />
            <text x={X(i)} y={192} textAnchor="middle" fontSize={12} fill="currentColor">
              {n}
            </text>
          </g>
        ))}
      </svg>
      <Readout>
        x ↦ {R.names[a].includes("+") ? `(${R.names[a]})` : R.names[a]}x on {R.label}. {one ? `No two arrows meet, so ${R.n} arrows must hit all ${R.n} targets, and one of them hits 1: ${R.names[a]} · ${R.names[inverse]} = 1.` : `The arrows from ${R.names[p]} and ${R.names[q]} meet at ${R.names[f[p]]}, so ${R.names[a]} times their difference is 0: ${R.names[a]} is a zero divisor. Some targets are missed, and 1 is one of them.`} {one ? "In ℤ the map x ↦ 3x is also one-to-one, but it misses 1: finiteness is what does the work." : ""}
      </Readout>
    </Viz>
  );
}
