"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { bary, convexHull, inConvex, type P2 } from "./hull";

type Set = "a" | "b";
const SETS: Record<Set, { label: string; pts: P2[] }> = {
  a: {
    label: "seven points",
    pts: [
      [1, 1],
      [6, 0],
      [8, 3],
      [5, 7],
      [1, 5],
      [4, 3],
      [3, 5],
    ],
  },
  b: {
    label: "a square and its centre",
    pts: [
      [1, 1],
      [7, 1],
      [7, 7],
      [1, 7],
      [4, 4],
    ],
  },
};

/** Lay 8.3 (convex combinations, convex hulls, theorem 7, Carathéodory's theorem 10): a point of the hull of points in the plane is a convex combination of at most three of them. */
export function ConvexHull() {
  const [set, setSet] = useState<Set>("a");
  const [px, setPx] = useState(5);
  const [py, setPy] = useState(4);
  const pts = SETS[set].pts;
  const hull = convexHull(pts);
  const p: P2 = [px, py];
  const inside = inConvex(hull, p);
  // fan triangulation of the hull from its first vertex; find the triangle holding p
  let tri: [P2, P2, P2] | null = null;
  let w: [number, number, number] = [0, 0, 0];
  if (inside) {
    for (let i = 1; i + 1 < hull.length; i++) {
      const b = bary(hull[0], hull[i], hull[i + 1], p);
      if (b.every((x) => x >= -1e-9)) {
        tri = [hull[0], hull[i], hull[i + 1]];
        w = b;
        break;
      }
    }
  }
  const name = (q: P2) => `(${q[0]}, ${q[1]})`;

  return (
    <Viz label="Convex hulls and Carathéodory's theorem">
      <Controls>
        <Choice
          label="points"
          options={(Object.keys(SETS) as Set[]).map((k) => ({
            value: k,
            label: SETS[k].label,
          }))}
          value={set}
          onChange={(v) => setSet(v as Set)}
        />
        <Stepper
          label="p₁"
          value={px}
          min={-1}
          max={10}
          step={0.5}
          onChange={setPx}
          format={(v) => fmt(v, 1)}
        />
        <Stepper
          label="p₂"
          value={py}
          min={-1}
          max={9}
          step={0.5}
          onChange={setPy}
          format={(v) => fmt(v, 1)}
        />
      </Controls>
      <Plot
        xmin={-1}
        xmax={10}
        ymin={-1}
        ymax={9}
        width={400}
        height={360}
        label="the points, their convex hull, the test point p, and a triangle of three of the points that contains p"
      >
        {(s) => (
          <>
            <polygon
              points={hull.map((q) => `${s.x(q[0])},${s.y(q[1])}`).join(" ")}
              fill="var(--link)"
              fillOpacity={0.1}
              stroke="var(--link)"
              strokeWidth={2}
            />
            {tri && (
              <polygon
                points={tri.map((q) => `${s.x(q[0])},${s.y(q[1])}`).join(" ")}
                fill="var(--success)"
                fillOpacity={0.2}
                stroke="var(--success)"
              />
            )}
            {pts.map((q, i) => (
              <circle
                key={i}
                cx={s.x(q[0])}
                cy={s.y(q[1])}
                r={4}
                fill="currentColor"
              />
            ))}
            <circle cx={s.x(p[0])} cy={s.y(p[1])} r={5} fill="var(--error)" />
          </>
        )}
      </Plot>
      <Readout>
        The hull (blue) has {hull.length} corners; the other points are convex
        combinations of them.{" "}
        {inside && tri ? (
          <>
            p = ({fmt(px, 1)}, {fmt(py, 1)}) is in the hull, and the green
            triangle shows it as a convex combination of just three of the
            points: p = {fmt(w[0], 3)}·{name(tri[0])} + {fmt(w[1], 3)}·
            {name(tri[1])} + {fmt(w[2], 3)}·{name(tri[2])}, with nonnegative
            weights adding to 1. In the plane three points always suffice: that
            is Carathéodory&apos;s theorem with n + 1 = 3.
          </>
        ) : (
          <>
            p = ({fmt(px, 1)}, {fmt(py, 1)}) is outside the hull: no convex
            combination of the points reaches it.
          </>
        )}
      </Readout>
    </Viz>
  );
}
