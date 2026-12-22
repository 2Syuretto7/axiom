"use client";

import { useState } from "react";
import { gcd } from "./groups";
import { signed } from "./quadratic";
import { r1, tap, Pick } from "./gparts";
import { Controls, Readout, Viz } from "./parts";

const D: Record<string, { label: string; ok: (d: number) => boolean; ring: string }> = {
  all: { label: "all non-zero integers", ok: () => true, ring: "ℚ" },
  two: { label: "powers of 2", ok: (d) => Number.isInteger(Math.log2(d)), ring: "ℤ[½]" },
  odd: { label: "odd integers", ok: (d) => d % 2 === 1, ring: "ℤ₍₂₎, the localisation at 2" },
};

/** Dummit and Foote 7.5: a fraction is a class of pairs (r, d), and the class is a line through the origin. */
export function FractionRays() {
  const [key, setKey] = useState("all");
  const [[r, d], setP] = useState<[number, number]>([2, 4]);
  const { ok, ring } = D[key];
  const good = ok(d) ? d : 1;
  const g = gcd(r, good) || 1;
  const [r0, d0] = [r / g, good / g];
  const X = (x: number) => r1(190 + 30 * x);
  const Y = (y: number) => r1(262 - 28 * y);
  const t = Math.min(8.9 / good, r ? 6.2 / Math.abs(r) : 99);
  const mates = Array.from({ length: 8 }, (_, i) => i + 1).filter((e) => ok(e) && (r * e) % good === 0 && Math.abs((r * e) / good) <= 6);
  return (
    <Viz label="fractions as lines of pairs">
      <Controls>
        <Pick label="Allowed denominators D" value={key} onChange={(k) => {
          setKey(k);
          setP(k === "odd" ? [2, 3] : [2, 4]);
        }} options={Object.entries(D).map(([value, x]) => ({ value, label: x.label }))} />
      </Controls>
      <svg viewBox="0 0 410 290" width={410} height={290} role="group" aria-label="Pairs (r, d), with d upwards">
        <line x1={0} x2={380} y1={Y(0)} y2={Y(0)} stroke="currentColor" strokeOpacity={0.4} />
        <line x1={X(0)} y1={Y(0)} x2={X(r * t)} y2={Y(good * t)} stroke="var(--link)" strokeWidth={2.5} />
        {Array.from({ length: 13 * 8 }, (_, k) => {
          const [x, y] = [(k % 13) - 6, Math.floor(k / 13) + 1];
          if (!ok(y)) return <circle key={k} cx={X(x)} cy={Y(y)} r={1.5} fill="currentColor" opacity={0.25} />;
          const on = x * good === r * y;
          return (
            <g key={k} {...tap(`${signed(x)} over ${y}`, () => setP([x, y]), on)}>
              <circle cx={X(x)} cy={Y(y)} r={13} fill="transparent" />
              <circle cx={X(x)} cy={Y(y)} r={on ? 8 : 4} fill={on ? "var(--link)" : "currentColor"} fillOpacity={on ? 1 : 0.6} />
            </g>
          );
        })}
        {[1, 2, 3, 4, 5, 6, 7, 8].filter(ok).map((y) => (
          <text key={y} x={404} y={Y(y) + 4} textAnchor="end" fontSize={11} fill="currentColor" opacity={0.6}>
            /{y}
          </text>
        ))}
      </svg>
      <Readout>
        {mates.length > 1 ? `The pairs ${mates.map((e) => `(${signed((r * e) / good)}, ${e})`).join(", ")} lie on one line through the origin, so they are one fraction:` : `The pair (${signed(r)}, ${good}) is the only one on its line in this picture, though the line goes on. It is the fraction`} {signed(r)}/{good}{g > 1 ? ` = ${signed(r0)}/${d0}` : ""}. Two pairs (r, d) and (s, e) are equal as fractions when re = sd. With this D the fractions form {ring}. {key === "all" ? "Every line but the horizontal one is a fraction, so every non-zero element has an inverse: turn the line over." : key === "two" ? `Here ${d0 === 1 && Math.abs(r0) === 3 ? "3 has no inverse, since 1/3 has no pair on an allowed row." : "1/2 is allowed, so 2 is a unit, but 1/3 is on no allowed row."}` : "Here 1/3 is allowed, so 3 is a unit, but 1/2 is on no allowed row. The non-units are the fractions with even top."}
      </Readout>
    </Viz>
  );
}
