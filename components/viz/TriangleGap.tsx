"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { fmt } from "./plot";

/** |x + y| against |x| + |y|, with the two moves drawn as arrows on a number line. */
export function TriangleGap() {
  const [x, setX] = useState(3);
  const [y, setY] = useState(-5);
  const W = 460;
  const X = (v: number) => 20 + ((v + 10) / 20) * (W - 40);
  const s = x + y;
  const lhs = Math.abs(s);
  const rhs = Math.abs(x) + Math.abs(y);
  const same = x * y >= 0;
  return (
    <Viz label="the triangle inequality">
      <Controls>
        <Stepper label="x" value={x} min={-10} max={10} onChange={setX} format={fmt} />
        <Stepper label="y" value={y} min={-10} max={10} onChange={setY} format={fmt} />
      </Controls>
      <svg viewBox={`0 0 ${W} 110`} role="img" aria-label={`An arrow from 0 to x = ${x}, then an arrow of length |y| to x + y = ${s}.`} style={{ width: "100%", maxWidth: W }}>
        <defs>
          <marker id="tg-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
          </marker>
        </defs>
        <line x1={X(-10)} x2={X(10)} y1={80} y2={80} stroke="currentColor" opacity={0.5} />
        {[-10, -5, 0, 5, 10].map((t) => (
          <text key={t} x={X(t)} y={100} fontSize={10} textAnchor="middle" fill="currentColor" opacity={0.55}>
            {t}
          </text>
        ))}
        {x !== 0 ? <line x1={X(0)} x2={X(x)} y1={30} y2={30} stroke="currentColor" strokeWidth={2} markerEnd="url(#tg-head)" /> : null}
        {y !== 0 ? <line x1={X(x)} x2={X(s)} y1={50} y2={50} stroke="var(--link)" strokeWidth={2} markerEnd="url(#tg-head)" /> : null}
        <text x={X(x / 2)} y={22} fontSize={11} textAnchor="middle" fill="currentColor">
          x
        </text>
        <text x={X(x + y / 2)} y={64} fontSize={11} textAnchor="middle" fill="var(--link)">
          y
        </text>
        <circle cx={X(0)} cy={80} r={3.5} fill="currentColor" />
        <circle cx={X(s)} cy={80} r={4.5} fill="var(--link)" />
      </svg>
      <p className="mono-line">
        |x + y| = {fmt(lhs)} · |x| + |y| = {fmt(rhs)} · <span className="hot">{lhs === rhs ? "equal" : `short by ${fmt(rhs - lhs)}`}</span>
      </p>
      <Readout>
        {same
          ? `x and y have the same sign (or one is 0), so the second step carries on in the same direction and nothing is lost: |x + y| = |x| + |y|.`
          : `x and y have opposite signs, so the second step walks back over part of the first. The distance from 0 ends up shorter than the total walked, by ${fmt(rhs - lhs)} = 2·min(|x|, |y|).`}
      </Readout>
    </Viz>
  );
}
