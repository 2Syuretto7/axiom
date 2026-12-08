"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { ARROW_SETS, listed, reversible, turnedRound } from "@/lib/viz/functions";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

const WIDTH = 320;
const ROW = 44;
const LEFT = 70;
const RIGHT = 250;

/**
 * A function as arrows from its inputs to its outputs, chosen from a list,
 * and the same arrows turned round. Turned round, they make a function back
 * exactly when every output has exactly one arrow: a bijection, whose
 * arrows turned round are its inverse.
 */
export function ArrowReverser() {
  const marker = useId();
  const [key, setKey] = useState(ARROW_SETS[0].key);
  const [turned, setTurned] = useState<"forward" | "back">("forward");
  const s = ARROW_SETS.find((x) => x.key === key)!;
  const back = turnedRound(s);
  const ok = reversible(s);
  const rows = Math.max(s.inputs.length, s.outputs.length);
  const height = rows * ROW + 8;
  const y = (i: number) => 4 + ROW / 2 + i * ROW;

  const status =
    turned === "forward"
      ? `f sends ${s.inputs.map((a, i) => `${a} to ${s.sends[i]}`).join(", ")}. Turn the arrows round to try to undo it.`
      : ok
        ? `Turned round, every output has exactly one arrow back, so the arrows make a function: the inverse f⁻¹, with ${back.map((r) => `f⁻¹(${r.output}) = ${r.back[0]}`).join(", ")}.`
        : `Turned round, the arrows are not a function: ${back
            .filter((r) => r.back.length !== 1)
            .map((r) =>
              r.back.length === 0
                ? `${r.output} has no arrow back`
                : `${r.output} has arrows back to ${listed(r.back)}`,
            )
            .join(", and ")}. So f has no inverse.`;

  return (
    <Figure
      kind="arrow-reverser"
      title="Turning the arrows round"
      description={
        <>
          A function f drawn as arrows from its inputs, on the left, to its outputs, on the right,
          chosen from a list: a bijection, a function that is not injective, and one that is not
          surjective. The arrows can be turned round to point from the outputs back to the inputs.
          They then make a function, the inverse of f, exactly when every output has exactly one
          arrow back. An output with two arrows back, or none, means f cannot be undone.
        </>
      }
    >
      <Choice
        label="Function"
        options={ARROW_SETS.map((x) => ({ value: x.key, label: x.label }))}
        value={key}
        onChange={setKey}
      />
      <div className="mt-3">
        <Choice
          label="Arrows"
          options={[
            { value: "forward", label: "As f" },
            { value: "back", label: "Turned round" },
          ]}
          value={turned}
          onChange={setTurned}
        />
      </div>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="mx-auto mt-4 block w-full max-w-sm"
      >
        <defs>
          <marker
            id={marker}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="fill-fg-secondary" />
          </marker>
        </defs>
        {s.inputs.map((a, i) => {
          const j = s.outputs.indexOf(s.sends[i]);
          const [x1, y1, x2, y2] =
            turned === "forward"
              ? [LEFT + 16, y(i), RIGHT - 18, y(j)]
              : [RIGHT - 16, y(j), LEFT + 18, y(i)];
          return (
            <line
              key={a}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-fg-secondary"
              strokeWidth={1}
              markerEnd={`url(#${marker})`}
            />
          );
        })}
        {s.inputs.map((a, i) => (
          <text
            key={`in-${a}`}
            x={LEFT}
            y={y(i) + 5}
            textAnchor="end"
            className="fill-fg font-mono text-small"
          >
            {a}
          </text>
        ))}
        {back.map((r, j) => (
          <text
            key={`out-${r.output}`}
            x={RIGHT}
            y={y(j) + 5}
            textAnchor="start"
            className={cn(
              "font-mono text-small",
              turned === "back" && r.back.length !== 1 ? "fill-active" : "fill-fg",
            )}
          >
            {r.output}
          </text>
        ))}
      </svg>
      <ul
        className="mt-4 grid gap-1 font-mono text-small text-fg-secondary"
        aria-label={turned === "forward" ? "The arrows of f" : "The arrows turned round"}
        data-testid="arrows"
        data-reversible={ok ? "true" : "false"}
      >
        {turned === "forward"
          ? s.inputs.map((a, i) => <li key={a}>{`${a} → ${s.sends[i]}`}</li>)
          : back.map((r) => (
              <li key={r.output} data-output={r.output} data-back={r.back.join(",")}>
                {r.back.length === 0
                  ? `${r.output} → nothing`
                  : `${r.output} → ${r.back.join(" and ")}`}
              </li>
            ))}
      </ul>
      <VizStatus verdict={turned === "forward" ? "forward" : ok ? "inverse" : "no-inverse"}>
        {status}
      </VizStatus>
    </Figure>
  );
}
