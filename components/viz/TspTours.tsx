"use client";

import { useState } from "react";
import { Controls, Readout, Stepper, Viz } from "./parts";
import { GraphView, edgeKey, type Edge, type Pt } from "./graphParts";

const CITIES = ["Detroit", "Toledo", "Saginaw", "Grand Rapids", "Kalamazoo"];
const SHORT = ["D", "T", "S", "G", "K"];
const POS: Pt[] = [[290, 140], [250, 220], [250, 40], [80, 90], [60, 190]];
const DIST: Record<string, number> = { "0-1": 58, "0-2": 98, "0-3": 147, "0-4": 135, "1-2": 142, "1-3": 167, "1-4": 133, "2-3": 113, "2-4": 137, "3-4": 56 };
const EDGES: Edge[] = Object.keys(DIST).map((k) => k.split("-").map(Number) as Edge);
const d = (u: number, v: number) => DIST[edgeKey(u, v)];

/** The twelve circuits from Detroit, one from each pair of a circuit and its reverse. */
function tours(): { order: number[]; total: number }[] {
  const out: { order: number[]; total: number }[] = [];
  const perm = (rest: number[], acc: number[]): void => {
    if (!rest.length) {
      if (acc[0] < acc[acc.length - 1]) {
        const order = [0, ...acc, 0];
        out.push({ order, total: order.slice(1).reduce((s, v, i) => s + d(order[i], v), 0) });
      }
      return;
    }
    rest.forEach((v, i) => perm([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, v]));
  };
  perm([1, 2, 3, 4], []);
  return out;
}

const TOURS = tours();
const BEST = Math.min(...TOURS.map((t) => t.total));

/** Rosen 10.6: the travelling salesperson problem for five cities, by checking every circuit. */
export function TspTours() {
  const [k, setK] = useState(0);
  const t = TOURS[k];
  const hot = new Set(t.order.slice(1).map((v, i) => edgeKey(t.order[i], v)));
  return (
    <Viz label="Every circuit through five cities">
      <Controls>
        <Stepper label="circuit" value={k + 1} min={1} max={TOURS.length} onChange={(v) => setK(v - 1)} />
        <button className="viz-button" onClick={() => setK(TOURS.findIndex((x) => x.total === BEST))}>
          shortest
        </button>
      </Controls>
      <GraphView pos={POS} labels={SHORT} edges={EDGES} width={340} height={260} edgeLabels={EDGES.map(([u, v]) => d(u, v))} hotEdges={hot} dimEdges={new Set(EDGES.map(([u, v]) => edgeKey(u, v)).filter((x) => !hot.has(x)))} ariaLabel="five cities with the distances between them" />
      <Readout>
        {`Circuit ${k + 1} of ${TOURS.length}: ${t.order.map((v) => CITIES[v]).join(", ")}, total ${t.order
          .slice(1)
          .map((v, i) => d(t.order[i], v))
          .join(" + ")} = ${t.total} miles.${t.total === BEST ? " This is the shortest of the twelve." : ` The shortest is ${BEST} miles.`}`}
      </Readout>
    </Viz>
  );
}
