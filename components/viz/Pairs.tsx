"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";

type St = { label: string; p: (x: number, y: number) => boolean };
const STS: Record<string, St> = {
  div: { label: "x divides y", p: (x, y) => y % x === 0 },
  less: { label: "x < y", p: (x, y) => x < y },
  sum: { label: "x + y = 7", p: (x, y) => x + y === 7 },
  line: { label: "y = 2x − 3", p: (x, y) => y === 2 * x - 3 },
  even: { label: "x + y is even", p: (x, y) => (x + y) % 2 === 0 },
};

/**
 * A × B as a grid of dots, A = {1, …, m} across and B = {1, …, n} up,
 * with the truth set of a statement P(x, y) picked out.
 */
export function Pairs({ st = "div" }: { st?: string }) {
  const [key, setKey] = useState(st in STS ? st : "div");
  const [m, setM] = useState(5);
  const [n, setN] = useState(6);
  const s = STS[key];
  const A = Array.from({ length: m }, (_, i) => i + 1);
  const B = Array.from({ length: n }, (_, i) => i + 1);
  const truth = A.flatMap((x) => B.filter((y) => s.p(x, y)).map((y) => [x, y] as const));
  const cell = 40;
  const W = 40 + 6 * cell;
  const H = 64 + 6 * cell;
  const X = (x: number) => 40 + (x - 0.5) * cell;
  const Y = (y: number) => H - 44 - (y - 0.5) * cell;
  const list = truth.map(([x, y]) => `(${x}, ${y})`).join(", ");
  return (
    <Viz>
      <Controls>
        <Choice label="Statement" value={key} onChange={(v) => setKey(v)} options={Object.entries(STS).map(([v, t]) => ({ value: v, label: t.label }))} />
      </Controls>
      <Controls>
        <Stepper label="size of A" value={m} min={1} max={6} onChange={setM} />
        <Stepper label="size of B" value={n} min={1} max={6} onChange={setN} />
      </Controls>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A × B with A = {1, …, ${m}} and B = {1, …, ${n}}. The truth set of ${s.label} is {${list}}.`} style={{ width: "100%", maxWidth: W }}>
        <text x={W - 8} y={H - 4} textAnchor="end" className="geo-small">x in A</text>
        <text x={6} y={14} className="geo-small">y in B</text>
        {A.map((x) => (
          <text key={`a${x}`} x={X(x)} y={H - 24} textAnchor="middle" className="geo-small">
            {x}
          </text>
        ))}
        {B.map((y) => (
          <text key={`b${y}`} x={24} y={Y(y) + 4} textAnchor="middle" className="geo-small">
            {y}
          </text>
        ))}
        {A.flatMap((x) =>
          B.map((y) => {
            const on = s.p(x, y);
            return (
              <circle
                key={`${x},${y}`}
                cx={X(x)}
                cy={Y(y)}
                r={on ? 9 : 4}
                fill={on ? "var(--link)" : "currentColor"}
                opacity={on ? 1 : 0.35}
              />
            );
          }),
        )}
      </svg>
      <Readout>
        {`A × B has ${m} × ${n} = ${m * n} ordered pairs, one dot each. The truth set of "${s.label}" is the set of large dots: ${truth.length ? `{${list}}` : "∅, since no pair makes it true"}, ${truth.length} of the ${m * n}.`}
      </Readout>
    </Viz>
  );
}
