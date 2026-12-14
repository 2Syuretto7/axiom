"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

function eq(a: number, b: number, c: number) {
  const x = a === 0 ? "" : `${a === 1 ? "" : a === -1 ? "−" : fmt(a)}x`;
  const y = b === 0 ? "" : `${x ? (b < 0 ? " − " : " + ") : b < 0 ? "−" : ""}${Math.abs(b) === 1 ? "" : fmt(Math.abs(b))}y`;
  return `${x}${y || (x ? "" : "0")} = ${fmt(c)}`;
}

function Line({ a, b, c, s, cls }: { a: number; b: number; c: number; s: { x: (v: number) => number; y: (v: number) => number }; cls: string }) {
  if (a === 0 && b === 0) return null;
  if (b !== 0) {
    const y = (x: number) => (c - a * x) / b;
    return <line x1={s.x(-10)} y1={s.y(y(-10))} x2={s.x(10)} y2={s.y(y(10))} className={cls} stroke="currentColor" strokeWidth={2} />;
  }
  return <line x1={s.x(c / a)} y1={s.y(-10)} x2={s.x(c / a)} y2={s.y(10)} className={cls} stroke="currentColor" strokeWidth={2} />;
}

export function TwoLines() {
  const [a1, setA1] = useState(1);
  const [b1, setB1] = useState(1);
  const [c1, setC1] = useState(5);
  const [a2, setA2] = useState(2);
  const [b2, setB2] = useState(-1);
  const [c2, setC2] = useState(1);
  const D = a1 * b2 - a2 * b1;
  const x = D !== 0 ? (c1 * b2 - c2 * b1) / D : NaN;
  const y = D !== 0 ? (a1 * c2 - a2 * c1) / D : NaN;
  // Same line when one equation is a multiple of the other.
  const same = D === 0 && a1 * c2 === a2 * c1 && b1 * c2 === b2 * c1 && !(a1 === 0 && b1 === 0) && !(a2 === 0 && b2 === 0);
  const S = (label: string, v: number, set: (n: number) => void) => <Stepper label={label} value={v} min={-6} max={6} onChange={set} format={fmt} />;

  return (
    <Viz>
      <Controls>
        <span className="tone-a mono-line">{eq(a1, b1, c1)}</span>
        {S("a", a1, setA1)}
        {S("b", b1, setB1)}
        {S("c", c1, setC1)}
      </Controls>
      <Controls>
        <span className="tone-b mono-line">{eq(a2, b2, c2)}</span>
        {S("a", a2, setA2)}
        {S("b", b2, setB2)}
        {S("c", c2, setC2)}
      </Controls>
      <Plot xmin={-10} xmax={10} ymin={-10} ymax={10} width={420} height={420} label={`Two lines; ${D !== 0 ? `they cross at (${fmt(x)}, ${fmt(y)})` : same ? "they are the same line" : "they are parallel"}`}>
        {(s) => (
          <>
            <Line a={a1} b={b1} c={c1} s={s} cls="tone-a" />
            <Line a={a2} b={b2} c={c2} s={s} cls="tone-b" />
            {D !== 0 ? <circle cx={s.x(x)} cy={s.y(y)} r={5} fill="var(--text)" /> : null}
          </>
        )}
      </Plot>
      <p className="mono-line">a₁b₂ − a₂b₁ = {fmt(a1 * b2)} − {a2 * b1 < 0 ? `(${fmt(a2 * b1)})` : fmt(a2 * b1)} = <span className="hot">{fmt(D)}</span></p>
      <Readout>
        {D !== 0
          ? `The lines cross at one point, x = ${fmt(x)}, y = ${fmt(y)}: the system has exactly one solution.`
          : same
            ? "The two equations describe the same line, so every point on it is a solution: infinitely many."
            : "The lines are parallel and never meet: the system has no solution."}
      </Readout>
    </Viz>
  );
}
