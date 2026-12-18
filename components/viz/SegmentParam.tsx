"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";

/** Spivak's Problem 4-2: the points (1 − t)P + tQ, inside the segment exactly for 0 ≤ t ≤ 1. */
export function SegmentParam() {
  const [t10, setT] = useState(3);
  const [qx, setQx] = useState(4);
  const [qy, setQy] = useState(3);
  const t = t10 / 10;
  const P = { x: -2, y: -1 };
  const Q = { x: qx, y: qy };
  const X = { x: (1 - t) * P.x + t * Q.x, y: (1 - t) * P.y + t * Q.y };
  const inside = t >= 0 && t <= 1;
  return (
    <Viz label="points of a segment">
      <Controls>
        <Stepper label="t" value={t10} min={-5} max={15} onChange={setT} format={(v) => fmt(v / 10)} />
        <Stepper label="Q x" value={qx} min={-5} max={5} onChange={setQx} format={fmt} />
        <Stepper label="Q y" value={qy} min={-4} max={4} onChange={setQy} format={fmt} />
      </Controls>
      <Plot xmin={-6} xmax={6} ymin={-5} ymax={5} width={460} height={380} label={`P = (−2, −1), Q = (${qx}, ${qy}), and the point (1 − t)P + tQ for t = ${fmt(t)}.`}>
        {(s) => {
          const far = (u: number) => ({ x: (1 - u) * P.x + u * Q.x, y: (1 - u) * P.y + u * Q.y });
          const a = far(-20);
          const b = far(20);
          return (
            <>
              <line x1={s.x(a.x)} y1={s.y(a.y)} x2={s.x(b.x)} y2={s.y(b.y)} stroke="currentColor" opacity={0.25} strokeDasharray="4 4" />
              <line x1={s.x(P.x)} y1={s.y(P.y)} x2={s.x(Q.x)} y2={s.y(Q.y)} stroke="currentColor" strokeWidth={2.4} />
              <circle cx={s.x(P.x)} cy={s.y(P.y)} r={4} fill="currentColor" />
              <circle cx={s.x(Q.x)} cy={s.y(Q.y)} r={4} fill="currentColor" />
              <text x={s.x(P.x) - 10} y={s.y(P.y) + 16} fontSize={12} fill="currentColor">P</text>
              <text x={s.x(Q.x) + 8} y={s.y(Q.y) - 6} fontSize={12} fill="currentColor">Q</text>
              <circle cx={s.x(X.x)} cy={s.y(X.y)} r={6} fill={inside ? "var(--success)" : "var(--error)"} />
            </>
          );
        }}
      </Plot>
      <p className="mono-line">
        (1 − t)P + tQ = ({fmt(X.x)}, {fmt(X.y)}) · <span className="hot">{inside ? "on the segment PQ" : "on the line, off the segment"}</span>
      </p>
      <Readout>
        {t === 0
          ? "t = 0 gives P itself."
          : t === 1
            ? "t = 1 gives Q itself."
            : t === 0.5
              ? "t = 1/2 gives the midpoint, the average of P and Q."
              : inside
                ? `t = ${fmt(t)}: the point is the fraction ${fmt(t)} of the way from P to Q. Every t between 0 and 1 gives a point of the segment, and every point of the segment comes from one such t.`
                : `t = ${fmt(t)} lies outside [0, 1], so the point is on the line through P and Q but beyond ${t < 0 ? "P" : "Q"}.`}
      </Readout>
    </Viz>
  );
}
