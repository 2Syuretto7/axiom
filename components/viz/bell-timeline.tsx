"use client";

import { useState } from "react";
import { hcf, lcm, times } from "@/lib/viz/numbers";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const WIDTH = 320;
const LEFT = 64;
const RIGHT = 12;

const list = (ns: number[]) =>
  ns.length <= 1 ? ns.join("") : `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}`;

/**
 * Two lights flashing every a and every b seconds, both starting at 0, shown
 * up to a × b seconds. They flash together at the common multiples, which are
 * the multiples of the lowest one.
 */
export function BellTimeline() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(8);
  const span = a * b;
  const g = hcf(a, b);
  const l = lcm(a, b);
  const both = times(l, span);
  const x = (t: number) => LEFT + (t * (WIDTH - LEFT - RIGHT)) / span;

  return (
    <Figure
      kind="bell-timeline"
      title="Flash timeline"
      description={
        <>
          Two lighthouses flash together at time 0, then the first every a seconds and the second
          every b seconds. The timeline runs to a × b seconds, with a dot for each flash. Times when
          both flash are marked by a line across both rows: they are the common multiples of a and
          b, every one a multiple of the lowest. When a and b share no factor but 1, the first
          meeting is at a × b; when they share one, it comes sooner.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First" value={a} min={2} max={9} onChange={setA} />
        <Stepper label="Second" value={b} min={2} max={9} onChange={setB} />
      </ControlRow>
      <div className="mt-5 flex justify-center">
        <svg
          aria-hidden="true"
          data-testid="timeline"
          data-meetings={both.length}
          width={WIDTH}
          height={78}
          viewBox={`0 0 ${WIDTH} 78`}
          className="block h-auto max-w-full"
        >
          {[0, ...both].map((t) => (
            <line
              key={`m${t}`}
              x1={x(t)}
              x2={x(t)}
              y1={8}
              y2={52}
              strokeWidth={2}
              className="stroke-accent-500"
            />
          ))}
          {[
            { every: a, y: 18 },
            { every: b, y: 42 },
          ].map(({ every, y }, row) => (
            <g key={row}>
              <text x={0} y={y + 4} fontSize={12} className="fill-fg-secondary font-mono">
                every {every}
              </text>
              <line x1={x(0)} x2={x(span)} y1={y} y2={y} strokeWidth={1} className="stroke-line" />
              {[0, ...times(every, span)].map((t) => (
                <circle
                  key={t}
                  data-flash={`${row}-${t}`}
                  cx={x(t)}
                  cy={y}
                  r={3.5}
                  className="fill-fg"
                />
              ))}
            </g>
          ))}
          {[0, ...both].map((t) => (
            <text
              key={`t${t}`}
              x={x(t)}
              y={70}
              fontSize={12}
              textAnchor="middle"
              className="fill-fg font-mono"
            >
              {t}
            </text>
          ))}
        </svg>
      </div>
      <VizStatus verdict={g === 1 ? "coprime" : "shared"}>
        Up to {span} seconds, they flash together at {list(both)}: every {l} seconds, the lowest
        common multiple of {a} and {b}.{" "}
        {g === 1
          ? `${a} and ${b} share no factor but 1, so the first meeting is at ${a} × ${b} = ${span}.`
          : `${a} and ${b} share the factor ${g}, so they meet sooner than ${a} × ${b}: hcf × lcm = ${g} × ${l} = ${span}.`}
      </VizStatus>
    </Figure>
  );
}
