"use client";

import { useState } from "react";
import { Act } from "./gparts";
import { Controls, Readout, Stepper, Viz, gcd } from "./parts";

const eighth = (v: number) => {
  const s = v < 0 ? "−" : "";
  const [n, m] = [Math.floor(Math.abs(v) / 8), Math.abs(v) % 8];
  return `${s}${n || !m ? n : ""}${["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"][m]}`;
};
/** k/64 in lowest terms. */
const part = (x: number) => {
  const k = Math.round(x * 64);
  const g = gcd(k, 64);
  return k % 64 ? `${k / g}/${64 / g}` : String(k / 64);
};
const sum = (v: number[]) => v.reduce((s, x) => s + x * x, 0);

/** Herstein 7.4: every real quaternion is within norm 1/2 of a Hurwitz quaternion, but not of an integral one. */
export function HurwitzRounding() {
  // Coordinates in eighths.
  const [x, setX] = useState([4, 4, 4, 4]);
  const whole = x.map((v) => Math.round(v / 8) * 8 + 0);
  const half = x.map((v) => Math.floor(v / 8) * 8 + 4);
  const d = (y: number[]) => x.map((v, i) => Math.abs(v - y[i]));
  const [a, b] = [sum(d(whole)) / 64, sum(d(half)) / 64];
  const best = Math.min(a, b);
  const bar = (y: number, v: number[], total: number, name: string, tone: string) => (
    <g>
      <text x={8} y={y - 8} fontSize={13} fill="currentColor">
        {name}: ({v.map(eighth).join(", ")}), N = {part(total)}
      </text>
      {d(v).map((t, i, all) => {
        const before = all.slice(0, i).reduce((s, w) => s + w * w, 0) / 64;
        return <rect key={i} x={8 + 320 * before} y={y} width={Math.max((320 * t * t) / 64 - 1.5, 0)} height={24} fill={tone} fillOpacity={0.45 + 0.17 * (i % 2)} />;
      })}
    </g>
  );
  return (
    <Viz label="rounding a quaternion">
      <Controls>
        {["1", "i", "j", "k"].map((n, i) => (
          <Stepper key={n} label={n} value={x[i]} min={-16} max={16} onChange={(v) => setX(x.map((w, j) => (j === i ? v : w)))} format={eighth} />
        ))}
      </Controls>
      <Controls>
        <Act onClick={() => setX([4, 4, 4, 4])}>Worst for integers</Act>
        <Act onClick={() => setX([2, 2, 2, 2])}>Quarters</Act>
        <Act onClick={() => setX([4, 4, 0, 0])}>Worst for Hurwitz</Act>
        <Act onClick={() => setX([3, 11, -6, 9])}>Another</Act>
      </Controls>
      <svg viewBox="0 0 360 150" width={360} height={150} role="img" aria-label={`Squared distances ${a} and ${b}`}>
        <path d="M168 34V64M168 96V138" stroke="currentColor" strokeOpacity={0.6} strokeDasharray="4 4" />
        <line x1={328} x2={328} y1={14} y2={138} stroke="var(--error)" strokeWidth={2} />
        {bar(36, whole, a, "nearest integers", a <= b ? "var(--link)" : "currentColor")}
        {bar(98, half, b, "nearest halves", b < a ? "var(--link)" : "currentColor")}
        <text x={168} y={149} textAnchor="middle" fontSize={11} fill="currentColor">
          ½
        </text>
        <text x={328} y={149} textAnchor="middle" fontSize={11} fill="currentColor">
          1
        </text>
      </svg>
      <Readout>
        Each bar adds up four squares, one for each coordinate, to give the norm of the error. Rounding to whole numbers leaves {part(a)}{a === 1 ? ": not less than 1, so division with remainder fails there" : ""}. Rounding to halves leaves {part(b)}. The Hurwitz ring has both, and takes the better: {part(best)}. {best === 0.5 ? "This is as bad as it gets." : "It never exceeds ½."} In each coordinate the two errors add up to ½, so their squares add up to at most ¼, and the two bars together never pass 1.
      </Readout>
    </Viz>
  );
}
