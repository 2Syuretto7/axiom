"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";

const TICKS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9, 10];
const LABELLED = [1, 2, 3, 4, 5, 6, 8];
const MINOR = Array.from({ length: 90 }, (_, i) => 1 + i * 0.1).filter((v) => v < 10);
const show = (v: number) => (Math.round(v * 100) / 100).toString();

/** Two logarithmic scales: sliding one along the other adds logarithms, which multiplies numbers. */
export function SlideRule() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const W = 480;
  const pad = 30;
  const len = (W - 2 * pad) / 2; // one decade; the upper scale runs over two decades
  const X = (v: number) => pad + Math.log10(v) * len;
  const product = a * b;
  const shift = Math.log10(a) * len;
  const mark = X(product);
  return (
    <Viz>
      <Controls>
        <Stepper label="a" value={a} min={1} max={9.9} step={0.1} onChange={setA} format={show} />
        <Stepper label="b" value={b} min={1} max={9.9} step={0.1} onChange={setB} format={show} />
      </Controls>
      <svg viewBox={`0 0 ${W} 170`} role="img" aria-label={`Slide rule: the lower scale's 1 is set under ${show(a)} on the upper scale; under ${show(b)} on the lower scale the upper scale reads ${show(product)}.`} style={{ width: "100%", maxWidth: W }}>
        {/* Upper, fixed scale: 1 to 100 over two decades. */}
        <rect x={pad} y={20} width={2 * len} height={46} fill="currentColor" opacity={0.05} />
        {[1, 10].flatMap((k) =>
          MINOR.map((v) => <line key={`u${k}-${v}`} x1={X(k * v)} x2={X(k * v)} y1={66} y2={60} stroke="currentColor" opacity={0.35} />),
        )}
        {[1, 10].flatMap((k) =>
          TICKS.map((v) => (
            <g key={`U${k}-${v}`}>
              <line x1={X(k * v)} x2={X(k * v)} y1={66} y2={52} stroke="currentColor" opacity={0.8} />
              {LABELLED.includes(v) || (k === 10 && v === 10) ? (
                <text x={X(k * v)} y={44} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75}>
                  {k * v}
                </text>
              ) : null}
            </g>
          )),
        )}
        {/* Lower, sliding scale: one decade, 1 to 10, shifted by log a. */}
        <g transform={`translate(${shift} 0)`}>
          <rect x={pad} y={68} width={len} height={46} fill="var(--link)" opacity={0.12} />
          {MINOR.map((v) => (
            <line key={`l${v}`} x1={X(v)} x2={X(v)} y1={68} y2={74} stroke="currentColor" opacity={0.35} />
          ))}
          {TICKS.map((v) => (
            <g key={`L${v}`}>
              <line x1={X(v)} x2={X(v)} y1={68} y2={82} stroke="currentColor" opacity={0.8} />
              {LABELLED.includes(v) || v === 10 ? (
                <text x={X(v)} y={96} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.75}>
                  {v}
                </text>
              ) : null}
            </g>
          ))}
        </g>
        <line x1={X(a)} x2={X(a)} y1={14} y2={120} stroke="var(--success)" strokeWidth={2} />
        <line x1={mark} x2={mark} y1={14} y2={120} stroke="var(--link)" strokeWidth={2} />
        <text x={X(a)} y={136} fontSize={11} textAnchor="middle" fill="var(--success)">
          log a
        </text>
        <text x={mark} y={150} fontSize={11} textAnchor="middle" fill="var(--link)">
          log a + log b
        </text>
      </svg>
      <p className="mono-line">
        log {show(a)} + log {show(b)} = {Math.log10(a).toFixed(4)} + {Math.log10(b).toFixed(4)} = {(Math.log10(a) + Math.log10(b)).toFixed(4)} = log <span className="hot">{show(product)}</span>
      </p>
      <Readout>
        The 1 of the lower scale sits under {show(a)}. Under {show(b)} on the lower scale, the upper scale reads {show(product)}, because the two distances, log {show(a)} and log {show(b)}, add up to log {show(product)}.
      </Readout>
    </Viz>
  );
}
