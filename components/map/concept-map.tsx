import Link from "next/link";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { softHyphens } from "@/lib/text/hyphenate";
import type { MapBatch, MapConcept } from "@/lib/map/app";
import { STATUS_LABEL } from "@/lib/map/status";
import { MapEdges } from "./map-edges";
import { StatusLabel } from "./status";

const NODE_LOOK: Record<MapConcept["status"], string> = {
  mastered: "border-success",
  review: "border-warning",
  learning: "border-accent-500",
  ready: "border-fg-secondary",
  locked: "border-line",
  unwritten: "border-dashed border-line",
};

function place(c: MapConcept): CSSProperties {
  return {
    "--map-narrow-row": `${c.step + 1}`,
    "--map-narrow-column": `${c.start + 1} / span 2`,
    "--map-wide-row": `${c.start + 1} / span 2`,
    "--map-wide-column": `${c.step + 1}`,
  } as CSSProperties;
}

/**
 * One batch's concepts on a map: each a box that opens its page, in steps
 * that run down the page on a phone and across it on a wide screen, with an
 * arrow from each idea to the ideas that need it. The list under the map says
 * the same in words.
 */
export function ConceptMap({ batch }: { batch: MapBatch }) {
  const gridId = `map-${batch.id}`;
  const first = batch.concepts.filter((c) => c.step === 0).map((c) => c.title);
  // Arrows that skip a step run round the outside, each in its own lane.
  const channels = batch.edges.filter((e) => e.span > 1).length;
  const grid = {
    "--map-channel-space": `${channels ? 6 + channels * 7 : 0}px`,
    "--map-narrow-columns": `repeat(${batch.width * 2}, minmax(0, 1fr))`,
    "--map-wide-columns": `repeat(${batch.steps}, minmax(0, 1fr))`,
    "--map-wide-rows": `repeat(${batch.width * 2}, auto)`,
  } as CSSProperties;

  return (
    <figure className="map-frame" aria-labelledby={`${gridId}-caption`}>
      <div id={gridId} className="map-grid" style={grid} data-testid="concept-map">
        <MapEdges gridId={gridId} edges={batch.edges} />
        {batch.concepts.map((c) => (
          <Link
            key={c.id}
            href={`/map/${c.id}`}
            data-concept={c.id}
            data-status={c.status}
            style={place(c)}
            className={cn(
              "map-node relative z-10 flex min-h-16 flex-col justify-between gap-2 border bg-canvas p-2.5 hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              NODE_LOOK[c.status],
            )}
          >
            {/* The name read out is the plain title and the full status; the drawn
                title carries soft hyphens and the drawn status is the short one. */}
            <span className="sr-only">
              {c.title}, {STATUS_LABEL[c.status].toLowerCase()}
            </span>
            <span
              data-map-title
              aria-hidden="true"
              className="text-dense font-medium text-fg break-words"
            >
              {softHyphens(c.title)}
            </span>
            <span aria-hidden="true">
              <StatusLabel status={c.status} short />
            </span>
          </Link>
        ))}
      </div>
      <figcaption id={`${gridId}-caption`} className="mt-5 text-small text-fg-secondary">
        {batch.title}: {batch.concepts.length} ideas in {batch.steps} steps, starting from{" "}
        {first.join(" and ")}. Each arrow runs from an idea to one that needs it, and every idea is
        listed below with what it needs.
      </figcaption>
    </figure>
  );
}
