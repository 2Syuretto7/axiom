"use client";

import { useState } from "react";
import { Controls, Readout, Viz } from "./parts";

const OUT = ["p", "q", "r", "s"];
// Each press moves an input to its next choice: one of the four outputs, then no arrow, then two arrows.
const CHOICES: number[][] = [[0], [1], [2], [3], [], [0, 3]];
const name = (c: number[]) => (c.length === 0 ? "nothing" : c.map((i) => OUT[i]).join(" and "));

/** Arrows from four inputs to four outputs: is it a function, one-to-one, onto? */
export function ArrowDiagram() {
  const [pick, setPick] = useState<number[]>([0, 2, 2, 3]);
  const arrows = pick.map((k) => CHOICES[k]);
  const none = arrows.map((a, i) => (a.length === 0 ? i + 1 : 0)).filter(Boolean);
  const many = arrows.map((a, i) => (a.length > 1 ? i + 1 : 0)).filter(Boolean);
  const isFunction = none.length === 0 && many.length === 0;
  const hits = OUT.map((_, j) => arrows.filter((a) => a.includes(j)).length);
  const range = OUT.filter((_, j) => hits[j] > 0);
  const oneToOne = isFunction && hits.every((h) => h <= 1);
  const onto = isFunction && hits.every((h) => h >= 1);
  const W = 360;
  const H = 230;
  const yAt = (i: number) => 40 + i * 50;
  const xl = 80;
  const xr = 280;

  let verdict: string;
  if (!isFunction) {
    const parts: string[] = [];
    if (none.length) parts.push(`input ${none.join(" and ")} has no output, which breaks "every"`);
    if (many.length) parts.push(`input ${many.join(" and ")} has two outputs, which breaks "exactly one"`);
    verdict = `Not a function: ${parts.join("; and ")}.`;
  } else if (oneToOne && onto) {
    verdict = "A function, one-to-one and onto: a bijection. Every output receives exactly one arrow.";
  } else {
    const shared = OUT.filter((_, j) => hits[j] > 1);
    const missed = OUT.filter((_, j) => hits[j] === 0);
    verdict = `A function. ${shared.length ? `Not one-to-one: ${shared.join(", ")} receives more than one arrow.` : "One-to-one."} ${missed.length ? `Not onto: ${missed.join(", ")} is never reached.` : "Onto."}`;
  }

  return (
    <Viz>
      <Controls>
        {pick.map((k, i) => (
          <button
            key={i}
            type="button"
            className="viz-button"
            aria-label={`Input ${i + 1} goes to ${name(CHOICES[k])}. Press to change.`}
            onClick={() => setPick(pick.map((v, j) => (j === i ? (v + 1) % CHOICES.length : v)))}
          >
            {i + 1} → {name(CHOICES[k])}
          </button>
        ))}
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Arrow diagram. ${pick.map((k, i) => `${i + 1} goes to ${name(CHOICES[k])}`).join("; ")}.`} style={{ width: "100%", maxWidth: W }}>
        <defs>
          <marker id="arrow-diagram-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="var(--link)" />
          </marker>
        </defs>
        <ellipse cx={xl} cy={H / 2 - 5} rx={38} ry={105} fill="none" stroke="currentColor" opacity={0.25} />
        <ellipse cx={xr} cy={H / 2 - 5} rx={38} ry={105} fill="none" stroke="currentColor" opacity={0.25} />
        <text x={xl} y={H - 2} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.6}>
          domain
        </text>
        <text x={xr} y={H - 2} fontSize={12} textAnchor="middle" fill="currentColor" opacity={0.6}>
          codomain
        </text>
        {arrows.flatMap((a, i) =>
          a.map((j) => (
            <line key={`${i}-${j}`} x1={xl + 12} y1={yAt(i)} x2={xr - 14} y2={yAt(j)} stroke="var(--link)" strokeWidth={2} markerEnd="url(#arrow-diagram-head)" />
          )),
        )}
        {[0, 1, 2, 3].map((i) => (
          <g key={`in${i}`}>
            <circle cx={xl} cy={yAt(i)} r={5} fill={arrows[i].length === 1 ? "currentColor" : "var(--error)"} />
            <text x={xl - 14} y={yAt(i) + 5} fontSize={15} textAnchor="end" fill="currentColor">
              {i + 1}
            </text>
          </g>
        ))}
        {OUT.map((o, j) => (
          <g key={o}>
            <circle cx={xr} cy={yAt(j)} r={5} fill={range.includes(o) ? "var(--link)" : "currentColor"} opacity={range.includes(o) ? 1 : 0.4} />
            <text x={xr + 14} y={yAt(j) + 5} fontSize={15} fill="currentColor">
              {o}
            </text>
          </g>
        ))}
      </svg>
      <p className="mono-line">
        {isFunction ? (
          <>
            range = <span className="hot">{`{${range.join(", ")}}`}</span>
          </>
        ) : (
          <span className="tone-c">not a function</span>
        )}
      </p>
      <Readout>{verdict}</Readout>
    </Viz>
  );
}
