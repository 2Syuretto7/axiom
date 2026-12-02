"use client";

import { useState } from "react";
import { DAYS } from "@/lib/viz/fallacies";
import { Choice, VizStatus } from "./controls";
import { Figure } from "./figure";

type View = "all" | "weather" | "hot";

const W = 320;
const H = 210;
const LEFT = 40;
const BOTTOM = 40;
const TOP = 10;
const RIGHT = 12;
const MAX_SALES = 110;
const MAX_RESCUES = 8;

const x = (sales: number) => LEFT + (sales / MAX_SALES) * (W - LEFT - RIGHT);
const y = (rescues: number) => H - BOTTOM - (rescues / MAX_RESCUES) * (H - BOTTOM - TOP);

/**
 * Twelve days at the seaside: ice creams sold against swimmers rescued. The
 * dots rise together, until the weather is shown: hot days have more of both,
 * and among hot days alone the pattern disappears. A common cause made it.
 */
export function HiddenCause() {
  const [view, setView] = useState<View>("all");
  const shown = DAYS.filter((d) => view !== "hot" || d.hot);

  return (
    <Figure
      kind="hidden-cause"
      title="Hidden cause"
      description={
        <>
          A scatter plot of twelve days at a seaside town, with ice creams sold across and swimmers
          rescued up the side. Over all twelve days the dots rise from left to right: more sales go
          with more rescues. Marking the weather shows the six hot days, as squares, at the top
          right, and the six cool days, as circles, at the bottom left. Among the hot days alone,
          sales and rescues do not rise together at all. The weather causes both.
        </>
      }
    >
      <Choice
        label="Show"
        value={view}
        options={[
          { value: "all", label: "All days" },
          { value: "weather", label: "Mark the weather" },
          { value: "hot", label: "Hot days only" },
        ]}
        onChange={setView}
      />
      <div className="mt-5 flex justify-center">
        <svg
          aria-hidden="true"
          data-testid="scatter"
          data-days={shown.length}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto max-w-full"
        >
          <line x1={LEFT} y1={y(0)} x2={W - RIGHT} y2={y(0)} className="stroke-fg-secondary" />
          <line x1={LEFT} y1={y(0)} x2={LEFT} y2={TOP} className="stroke-fg-secondary" />
          {[0, 50, 100].map((s) => (
            <text
              key={`x${s}`}
              x={x(s)}
              y={y(0) + 16}
              fontSize={12}
              textAnchor="middle"
              className="fill-fg-secondary font-mono"
            >
              {s}
            </text>
          ))}
          {[0, 4, 8].map((r) => (
            <text
              key={`y${r}`}
              x={LEFT - 8}
              y={y(r) + 4}
              fontSize={12}
              textAnchor="end"
              className="fill-fg-secondary font-mono"
            >
              {r}
            </text>
          ))}
          <text
            x={(LEFT + W) / 2}
            y={H - 4}
            fontSize={12}
            textAnchor="middle"
            className="fill-fg-secondary"
          >
            Ice creams sold
          </text>
          <text
            x={12}
            y={(TOP + y(0)) / 2}
            fontSize={12}
            textAnchor="middle"
            transform={`rotate(-90 12 ${(TOP + y(0)) / 2})`}
            className="fill-fg-secondary"
          >
            Rescues
          </text>
          {shown.map((d, i) =>
            view !== "all" && d.hot ? (
              <rect
                key={i}
                data-hot="true"
                x={x(d.sales) - 5}
                y={y(d.rescues) - 5}
                width={10}
                height={10}
                className="fill-accent-500"
              />
            ) : (
              <circle
                key={i}
                data-hot={view === "all" ? undefined : "false"}
                cx={x(d.sales)}
                cy={y(d.rescues)}
                r={5}
                strokeWidth={1.5}
                className={view === "all" ? "fill-fg stroke-fg" : "fill-canvas stroke-fg"}
              />
            ),
          )}
        </svg>
      </div>
      <VizStatus
        verdict={view === "all" ? "pattern" : view === "weather" ? "marked" : "no-pattern"}
      >
        {view === "all"
          ? "On days with more ice-cream sales there were more rescues: the dots rise from left to right."
          : view === "weather"
            ? "The six hot days, the squares, are the days with both more sales and more rescues. Hot weather brings both: it is a common cause."
            : "Among the hot days alone, more sales go with no more rescues. The pattern came from the weather, not from the ice cream."}
      </VizStatus>
    </Figure>
  );
}
