"use client";

import { useState } from "react";
import { Readout, Viz } from "./parts";

const LEVELS = 5;
/** One choice in every column is one point of the product. */
export function ProductPoint() {
  const [x, setX] = useState<number[]>([1, 3, 0, 2, 2, 4, 1, 3]);
  const put = (i: number, v: number) => setX(x.map((o, j) => (j === i ? v : o)));
  const at = (i: number, v: number) => [34 + i * 56, 176 - v * 36] as const;
  return (
    <Viz label="a point with many coordinates">
      <svg viewBox="0 0 460 206" role="group" aria-label="Eight columns with five values each; one value is chosen in every column" style={{ width: "100%", maxWidth: 520 }}>
        <polyline points={x.map((v, i) => at(i, v).join(",")).join(" ")} fill="none" stroke="var(--link)" strokeWidth={2.5} />
        {x.map((v, i) =>
          Array.from({ length: LEVELS }, (_, k) => {
            const [cx, cy] = at(i, k);
            return (
              <g key={`${i}-${k}`} role="button" tabIndex={0} aria-pressed={v === k} aria-label={`Coordinate ${i + 1} is ${k}`} style={{ cursor: "pointer" }} onClick={() => put(i, k)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); put(i, k); } }}>
                <circle cx={cx} cy={cy} r={17} fill="transparent" />
                <circle cx={cx} cy={cy} r={v === k ? 7 : 3.5} fill={v === k ? "var(--link)" : "currentColor"} opacity={v === k ? 1 : 0.4} />
              </g>
            );
          }),
        )}
        {x.map((_, i) => <text key={i} x={at(i, 0)[0]} y={202} fontSize={12} textAnchor="middle" fill="currentColor">{i + 1}</text>)}
      </svg>
      <Readout>x = ({x.join(", ")}): one point of the product of eight copies of {"{0, 1, 2, 3, 4}"}, that is, one function from {"{1, …, 8}"} to {"{0, …, 4}"}. There are 5⁸ = 390 625 of them. With infinitely many columns there would be uncountably many.</Readout>
    </Viz>
  );
}
