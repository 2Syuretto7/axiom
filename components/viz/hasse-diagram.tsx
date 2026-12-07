"use client";

import { useState } from "react";
import { listed } from "@/lib/viz/sets";
import { ORDERS, covers, incomparable, maximal, minimal, type Order } from "@/lib/viz/relations";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const WIDTH = 320;
const GAP = 60;
const BOX = 26;

/** Where each member sits: a level for each rank, the members of a level spread evenly. */
function layout(o: Order) {
  const top = Math.max(...o.members.map(o.rank));
  const at = new Map<string, { x: number; y: number; w: number }>();
  for (let level = 0; level <= top; level++) {
    const row = o.members.filter((m) => o.rank(m) === level);
    row.forEach((m, i) =>
      at.set(m, {
        x: ((i + 1) * WIDTH) / (row.length + 1),
        y: 20 + (top - level) * GAP,
        w: 14 + m.length * 8,
      }),
    );
  }
  return { at, height: 40 + top * GAP };
}

/**
 * A partial order on a small set, chosen from a list, drawn as a Hasse
 * diagram: each member above the ones it comes after, with a line only for
 * a step that has nothing in between. The incomparable pairs, if any, are
 * what keep it from being a total order.
 */
export function HasseDiagram() {
  const [key, setKey] = useState(ORDERS[0].key);
  const o = ORDERS.find((x) => x.key === key)!;
  const lines = covers(o);
  const apart = incomparable(o);
  const { at, height } = layout(o);
  const total = apart.length === 0;

  const status = total
    ? `${o.label}: every two members compare, so the diagram is a single chain of ${lines.length} lines, a total order.`
    : `${o.label}: ${lines.length} lines. ${apart.length} pairs of members are incomparable, such as ${apart[0][0]} and ${apart[0][1]}, so this is a partial order but not a total one. Minimal: ${listed(minimal(o))}. Maximal: ${listed(maximal(o))}.`;

  return (
    <Figure
      kind="hasse-diagram"
      title="Hasse diagrams"
      description={
        <>
          A partial order on a small set, chosen from a list: the divisors of 12 or of 30 ordered by
          divides, the subsets of a, b and c ordered by being a subset, or the divisors of 12
          ordered by size. Each member is drawn above the members it comes after, and a line joins
          two members only when one comes just after the other, with nothing in between. The lines
          are listed below the drawing, with any pairs that are incomparable.
        </>
      }
    >
      <Choice
        label="Order"
        options={ORDERS.map((x) => ({ value: x.key, label: x.label }))}
        value={key}
        onChange={setKey}
      />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="mx-auto mt-4 block w-full max-w-sm"
      >
        {lines.map(([x, y]) => (
          <line
            key={`${x}-${y}`}
            x1={at.get(x)!.x}
            y1={at.get(x)!.y}
            x2={at.get(y)!.x}
            y2={at.get(y)!.y}
            className="stroke-fg-secondary"
            strokeWidth={1}
          />
        ))}
        {o.members.map((m) => {
          const p = at.get(m)!;
          return (
            <g key={m}>
              <rect
                x={p.x - p.w / 2}
                y={p.y - BOX / 2}
                width={p.w}
                height={BOX}
                className="fill-canvas stroke-line"
                strokeWidth={1}
              />
              <text
                x={p.x}
                y={p.y + 4}
                textAnchor="middle"
                className="fill-fg font-mono text-small"
              >
                {m}
              </text>
            </g>
          );
        })}
      </svg>
      <dl
        className="mt-4 grid gap-1 text-small"
        data-testid="hasse"
        data-lines={lines.length}
        data-incomparable={apart.length}
      >
        <div>
          <dt className="inline text-fg-secondary">Lines, from below to above: </dt>
          <dd className="inline font-mono text-fg">
            {lines.map(([x, y]) => `${x} to ${y}`).join("; ")}
          </dd>
        </div>
        <div>
          <dt className="inline text-fg-secondary">Incomparable pairs: </dt>
          <dd className="inline font-mono text-fg">
            {total ? "none" : apart.map(([x, y]) => `${x} and ${y}`).join("; ")}
          </dd>
        </div>
      </dl>
      <VizStatus verdict={total ? "total" : "partial"}>{status}</VizStatus>
    </Figure>
  );
}
