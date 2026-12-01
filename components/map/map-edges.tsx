"use client";

import { useId, useLayoutEffect, useState } from "react";
import type { MapEdge } from "@/lib/map/layout";

type Drawn = { key: string; d: string; long: boolean };
type Box = { left: number; right: number; top: number; bottom: number; cx: number; cy: number };

/**
 * The prerequisite arrows, drawn over the grid once the concepts have taken
 * their places, and again whenever the grid changes size.
 *
 * An arrow to the next step leaves the side facing it and curves into the
 * concept that needs it. An arrow that skips steps would cut across the ones
 * between, so it leaves through the gap after its source, runs round the
 * outside in a lane of its own (under the map when the steps run across,
 * beside it when they run down), and comes back in through the gap before
 * the concept that needs it.
 */
export function MapEdges({
  gridId,
  edges,
}: {
  gridId: string;
  edges: Array<MapEdge & { span: number }>;
}) {
  const [drawn, setDrawn] = useState<{ w: number; h: number; paths: Drawn[] }>({
    w: 0,
    h: 0,
    paths: [],
  });
  const marker = `arrow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useLayoutEffect(() => {
    const grid = document.getElementById(gridId);
    if (!grid) return;
    const draw = () => {
      const g = grid.getBoundingClientRect();
      const wide = getComputedStyle(grid).getPropertyValue("--map-wide").trim() === "1";
      const boxes = new Map<string, Box>();
      for (const el of grid.querySelectorAll<HTMLElement>("[data-concept]")) {
        const r = el.getBoundingClientRect();
        const left = r.left - g.left;
        const top = r.top - g.top;
        boxes.set(el.dataset.concept!, {
          left,
          top,
          right: left + r.width,
          bottom: top + r.height,
          cx: left + r.width / 2,
          cy: top + r.height / 2,
        });
      }
      const all = [...boxes.values()];
      const edgeOfNodes = wide
        ? Math.max(0, ...all.map((b) => b.bottom))
        : Math.max(0, ...all.map((b) => b.right));

      const paths: Drawn[] = [];
      let lane = 0;
      for (const e of edges) {
        const a = boxes.get(e.from);
        const b = boxes.get(e.to);
        if (!a || !b) continue;
        let d: string;
        const long = e.span > 1;
        if (long) {
          // Out into the gap after the source, round the outside in its own
          // lane, and back in through the gap before the concept that needs it.
          const c = edgeOfNodes + 6 + lane * 7;
          const k = 6 + lane * 3;
          lane++;
          d = wide
            ? `M${a.right} ${a.cy}H${a.right + k}V${c}H${b.left - k}V${b.cy}H${b.left - 4}`
            : `M${a.cx} ${a.bottom}V${a.bottom + k}H${c}V${b.top - k}H${b.cx}V${b.top - 4}`;
        } else if (!wide) {
          const m = (b.top - 4 - a.bottom) / 2;
          d = `M${a.cx} ${a.bottom}C${a.cx} ${a.bottom + m} ${b.cx} ${b.top - 4 - m} ${b.cx} ${b.top - 4}`;
        } else {
          const m = (b.left - 4 - a.right) / 2;
          d = `M${a.right} ${a.cy}C${a.right + m} ${a.cy} ${b.left - 4 - m} ${b.cy} ${b.left - 4} ${b.cy}`;
        }
        paths.push({ key: `${e.from}>${e.to}`, d, long });
      }
      setDrawn({ w: g.width, h: g.height, paths });
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [gridId, edges]);

  return (
    <svg
      aria-hidden="true"
      data-testid="map-edges"
      width={drawn.w}
      height={drawn.h}
      className="pointer-events-none absolute left-0 top-0 text-fg-faint"
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0.5 7.5 4 0 7.5Z" fill="currentColor" />
        </marker>
      </defs>
      {drawn.paths.map((p) => (
        <path
          key={p.key}
          data-edge={p.key}
          data-long={p.long ? "true" : undefined}
          d={p.d}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          markerEnd={`url(#${marker})`}
        />
      ))}
    </svg>
  );
}
