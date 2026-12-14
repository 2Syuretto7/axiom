"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Viz } from "./parts";

/**
 * Sketches for Hammack's section 1.1, exercises 39 to 52: sets of points in the plane.
 * The sketch stays hidden until the reader asks for it, so they can draw their own first.
 */

const R = 3; // window is [-R, R] x [-R, R]
const S = 46; // pixels per unit
const W = 2 * R * S;
const px = (x: number) => (x + R) * S;
const py = (y: number) => (R - y) * S;

type Shape =
  | { kind: "poly"; pts: [number, number][]; fill?: boolean; dashed?: boolean; thin?: boolean }
  | { kind: "dot"; at: [number, number] };

function curve(f: (x: number) => number, a = -R, b = R, n = 160): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const x = a + ((b - a) * i) / n;
    out.push([x, f(x)]);
  }
  return out;
}

function clipY(pts: [number, number][]): [number, number][] {
  return pts.map(([x, y]) => [x, Math.max(-R - 0.5, Math.min(R + 0.5, y))]);
}

const circle: [number, number][] = Array.from({ length: 121 }, (_, i) => {
  const t = (2 * Math.PI * i) / 120;
  return [Math.cos(t), Math.sin(t)];
});

type Sketch = { text: string; shapes: Shape[]; note: string; three?: boolean };

const H11: Record<string, Sketch> = {
  "39": {
    text: "{(x, y) : x ∈ [1, 2], y ∈ [1, 2]}",
    shapes: [{ kind: "poly", fill: true, pts: [[1, 1], [2, 1], [2, 2], [1, 2]] }],
    note: "A filled square, edges included.",
  },
  "40": {
    text: "{(x, y) : x ∈ [0, 1], y ∈ [1, 2]}",
    shapes: [{ kind: "poly", fill: true, pts: [[0, 1], [1, 1], [1, 2], [0, 2]] }],
    note: "A filled unit square sitting on the y-axis, edges included.",
  },
  "41": {
    text: "{(x, y) : x ∈ [−1, 1], y = 1}",
    shapes: [{ kind: "poly", pts: [[-1, 1], [1, 1]] }],
    note: "A horizontal segment, endpoints included.",
  },
  "42": {
    text: "{(x, y) : x = 2, y ∈ [0, 1]}",
    shapes: [{ kind: "poly", pts: [[2, 0], [2, 1]] }],
    note: "A vertical segment, endpoints included.",
  },
  "43": {
    text: "{(x, y) : |x| = 2, y ∈ [0, 1]}",
    shapes: [
      { kind: "poly", pts: [[2, 0], [2, 1]] },
      { kind: "poly", pts: [[-2, 0], [-2, 1]] },
    ],
    note: "Two vertical segments, at x = 2 and x = −2.",
  },
  "44": {
    text: "{(x, x²) : x ∈ ℝ}",
    shapes: [{ kind: "poly", pts: clipY(curve((x) => x * x)) }],
    note: "The parabola y = x².",
  },
  "45": {
    text: "{(x, y) : x, y ∈ ℝ, x² + y² = 1}",
    shapes: [{ kind: "poly", pts: circle }],
    note: "The unit circle: the curve only, not its inside.",
  },
  "46": {
    text: "{(x, y) : x, y ∈ ℝ, x² + y² ≤ 1}",
    shapes: [{ kind: "poly", fill: true, pts: circle }],
    note: "The filled unit disc, circle included.",
  },
  "47": {
    text: "{(x, y) : x, y ∈ ℝ, y ≥ x² − 1}",
    shapes: [
      { kind: "poly", fill: true, pts: [...clipY(curve((x) => x * x - 1)), [R, R + 0.5], [-R, R + 0.5]] },
    ],
    note: "Everything on or above the parabola y = x² − 1 (it goes on forever upwards).",
  },
  "48": {
    text: "{(x, y) : x, y ∈ ℝ, x > 1}",
    shapes: [
      { kind: "poly", fill: true, pts: [[1, -R - 0.5], [R + 0.5, -R - 0.5], [R + 0.5, R + 0.5], [1, R + 0.5]] },
      { kind: "poly", dashed: true, pts: [[1, -R - 0.5], [1, R + 0.5]] },
    ],
    note: "The half-plane to the right of the line x = 1. The line is dashed because it is not included.",
  },
  "49": {
    text: "{(x, x + y) : x ∈ ℝ, y ∈ ℤ}",
    shapes: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((k) => ({ kind: "poly" as const, pts: clipY(curve((x) => x + k)) })),
    note: "For each integer y, the points (x, x + y) form the line of slope 1 through (0, y). So: infinitely many parallel lines, one unit apart vertically.",
  },
  "50": {
    text: "{(x, x²/y) : x ∈ ℝ, y ∈ ℕ}",
    shapes: [1, 2, 3, 4, 5, 6, 8, 12].map((n) => ({ kind: "poly" as const, pts: clipY(curve((x) => (x * x) / n)) })),
    note: "With Hammack's ℕ = {1, 2, 3, …}: the parabolas y = x²/n for n = 1, 2, 3, …, each flatter than the last. The sketch shows a few of them.",
  },
  "51": {
    text: "{(x, y) ∈ ℝ² : (y − x)(y + x) = 0}",
    shapes: [
      { kind: "poly", pts: [[-R - 0.5, -R - 0.5], [R + 0.5, R + 0.5]] },
      { kind: "poly", pts: [[-R - 0.5, R + 0.5], [R + 0.5, -R - 0.5]] },
    ],
    note: "A product is 0 exactly when a factor is: the two lines y = x and y = −x.",
  },
  "52": {
    text: "{(x, y) ∈ ℝ² : (y − x²)(y + x²) = 0}",
    shapes: [
      { kind: "poly", pts: clipY(curve((x) => x * x)) },
      { kind: "poly", pts: clipY(curve((x) => -x * x)) },
    ],
    note: "The two parabolas y = x² and y = −x², touching at the origin.",
  },
};

const dots = (xs: number[], ys: number[]): Shape[] => xs.flatMap((x) => ys.map((y) => ({ kind: "dot" as const, at: [x, y] as [number, number] })));
const LAT = [-3, -2, -1, 0, 1, 2, 3];

/** Oblique projection for the two sketches in R^3: x comes towards the reader, down and to the left. */
const P = (x: number, y: number, z: number): [number, number] => [y - 0.5 * x - 0.6, z - 0.4 * x - 0.8];
const seg = (a: [number, number, number], b: [number, number, number], dashed = false): Shape => ({ kind: "poly", pts: [P(...a), P(...b)], dashed });
const axes3: Shape[] = [
  { kind: "poly", thin: true, pts: [P(0, 0, 0), P(3.2, 0, 0)] },
  { kind: "poly", thin: true, pts: [P(0, 0, 0), P(0, 2.4, 0)] },
  { kind: "poly", thin: true, pts: [P(0, 0, 0), P(0, 0, 2.6)] },
];
const arc = (z: number, from = 0, to = 2 * Math.PI): [number, number][] =>
  Array.from({ length: 61 }, (_, i) => {
    const t = from + ((to - from) * i) / 60;
    return P(Math.cos(t), Math.sin(t), z);
  });
const ring = (z: number, from = 0, to = 2 * Math.PI, dashed = false): Shape => ({ kind: "poly", dashed, pts: arc(z, from, to) });
// Under P, the circle point at angle t lands at horizontal position sin t - 0.5 cos t (plus a constant),
// which is extreme where tan t = -2: there the cylinder's silhouette edges stand. The arc between them
// through t = 0 faces the reader.
const front0 = Math.atan(-2);
const front1 = front0 + Math.PI;

const H12: Record<string, Sketch> = {
  "9": { text: "{1, 2, 3} × {−1, 0, 1}", shapes: dots([1, 2, 3], [-1, 0, 1]), note: "Nine points: three columns (x = 1, 2, 3) of three (y = −1, 0, 1)." },
  "10": { text: "{−1, 0, 1} × {1, 2, 3}", shapes: dots([-1, 0, 1], [1, 2, 3]), note: "Nine points: the picture of exercise 9 reflected in the line y = x." },
  "11": { text: "[0, 1] × [0, 1]", shapes: [{ kind: "poly", fill: true, pts: [[0, 0], [1, 0], [1, 1], [0, 1]] }], note: "The filled unit square, edges included." },
  "12": { text: "[−1, 1] × [1, 2]", shapes: [{ kind: "poly", fill: true, pts: [[-1, 1], [1, 1], [1, 2], [-1, 2]] }], note: "A filled rectangle, 2 wide and 1 tall." },
  "13": { text: "{1, 1.5, 2} × [1, 2]", shapes: [1, 1.5, 2].map((x) => ({ kind: "poly" as const, pts: [[x, 1], [x, 2]] as [number, number][] })), note: "Three vertical segments, at x = 1, 1.5 and 2, each from y = 1 to y = 2." },
  "14": { text: "[1, 2] × {1, 1.5, 2}", shapes: [1, 1.5, 2].map((y) => ({ kind: "poly" as const, pts: [[1, y], [2, y]] as [number, number][] })), note: "Three horizontal segments, at y = 1, 1.5 and 2." },
  "15": { text: "{1} × [0, 1]", shapes: [{ kind: "poly", pts: [[1, 0], [1, 1]] }], note: "A vertical segment from (1, 0) to (1, 1)." },
  "16": { text: "[0, 1] × {1}", shapes: [{ kind: "poly", pts: [[0, 1], [1, 1]] }], note: "A horizontal segment from (0, 1) to (1, 1)." },
  "17": { text: "ℕ × ℤ", shapes: dots([1, 2, 3], LAT), note: "With Hammack's ℕ = {1, 2, 3, …}: the lattice points with positive first coordinate, going on forever up, down and to the right." },
  "18": { text: "ℤ × ℤ", shapes: dots(LAT, LAT), note: "Every lattice point of the plane, going on forever in all directions." },
  "19": {
    text: "[0, 1] × [0, 1] × [0, 1]",
    three: true,
    shapes: [
      ...axes3,
      { kind: "poly", fill: true, pts: [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)] },
      { kind: "poly", fill: true, pts: [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)] },
      { kind: "poly", fill: true, pts: [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)] },
      seg([0, 0, 0], [1, 0, 0], true),
      seg([0, 0, 0], [0, 1, 0], true),
      seg([0, 0, 0], [0, 0, 1], true),
    ],
    note: "The solid unit cube in ℝ³, with one corner at the origin (hidden edges dashed).",
  },
  "20": {
    text: "{(x, y) ∈ ℝ² : x² + y² ≤ 1} × [0, 1]",
    three: true,
    shapes: [
      ...axes3,
      { kind: "poly", fill: true, pts: [...arc(0, front0, front1), ...arc(1, front0, front1).reverse()] },
      { kind: "poly", fill: true, pts: arc(1) },
      ring(0, front0, front1),
      ring(0, front1, front0 + 2 * Math.PI, true),
      ring(1),
      seg([Math.cos(front0), Math.sin(front0), 0], [Math.cos(front0), Math.sin(front0), 1]),
      seg([Math.cos(front1), Math.sin(front1), 0], [Math.cos(front1), Math.sin(front1), 1]),
    ],
    note: "A solid cylinder of radius 1 and height 1: the unit disc in the xy-plane, lifted through every height from 0 to 1.",
  },
};

const COLLECTIONS: Record<string, Record<string, Sketch>> = { h11: H11, h12: H12 };

export function PlaneSketch({ set: which = "h11" }: { set?: string }) {
  const SETS = COLLECTIONS[which] ?? H11;
  const OPTIONS = Object.keys(SETS).map((k) => ({ value: k, label: k }));
  const [ex, setEx] = useState(OPTIONS[0].value);
  const [shown, setShown] = useState(false);
  const set = SETS[ex];
  const three = !!set.three;
  const ticks = [-2, -1, 1, 2];
  return (
    <Viz label="Sketch it, then compare">
      <Controls>
        <Choice
          label="Exercise"
          options={OPTIONS}
          value={ex}
          onChange={(v) => {
            setEx(v);
            setShown(false);
          }}
        />
      </Controls>
      <p style={{ textAlign: "center", margin: "0.5rem 0" }}>
        Exercise {ex}: {set.text}
      </p>
      <div style={{ textAlign: "center" }}>
        <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label={shown ? `Sketch of exercise ${ex}` : "Empty axes"} style={{ width: "100%", maxWidth: W }}>
          <defs>
            <clipPath id="ps-clip">
              <rect x={0} y={0} width={W} height={W} />
            </clipPath>
          </defs>
          {three ? null : ticks.map((t) => (
            <g key={t} stroke="var(--rule, #8884)" strokeWidth={1}>
              <line x1={px(t)} y1={0} x2={px(t)} y2={W} />
              <line x1={0} y1={py(t)} x2={W} y2={py(t)} />
            </g>
          ))}
          {three ? null : <line x1={0} y1={py(0)} x2={W} y2={py(0)} stroke="currentColor" strokeWidth={1.2} />}
          {three ? null : <line x1={px(0)} y1={0} x2={px(0)} y2={W} stroke="currentColor" strokeWidth={1.2} />}
          {three ? null : ticks.map((t) => (
            <g key={`l${t}`} className="geo-small">
              <text x={px(t)} y={py(0) + 16} textAnchor="middle">
                {t}
              </text>
              <text x={px(0) - 6} y={py(t) + 5} textAnchor="end">
                {t}
              </text>
            </g>
          ))}
          {three ? (
            <g className="geo-small" style={{ fontStyle: "italic" }}>
              <text x={px(P(3.2, 0, 0)[0]) - 10} y={py(P(3.2, 0, 0)[1]) + 4} textAnchor="end">x</text>
              <text x={px(P(0, 2.4, 0)[0]) + 6} y={py(P(0, 2.4, 0)[1]) + 5}>y</text>
              <text x={px(P(0, 0, 2.6)[0]) + 6} y={py(P(0, 0, 2.6)[1]) + 5}>z</text>
            </g>
          ) : (
            <>
              <text x={W - 6} y={py(0) - 6} textAnchor="end" className="geo-small" style={{ fontStyle: "italic" }}>
                x
              </text>
              <text x={px(0) + 6} y={14} className="geo-small" style={{ fontStyle: "italic" }}>
                y
              </text>
            </>
          )}
          {shown || three ? (
            <g clipPath="url(#ps-clip)">
              {(shown ? set.shapes : axes3).map((s, k) =>
                s.kind === "dot" ? (
                  <circle key={k} cx={px(s.at[0])} cy={py(s.at[1])} r={4} fill="var(--link)" />
                ) : (
                  <polyline
                    key={k}
                    points={s.pts.map(([x, y]) => `${px(x)},${py(y)}`).join(" ")}
                    fill={s.fill ? "var(--link)" : "none"}
                    fillOpacity={s.fill ? 0.25 : undefined}
                    stroke={s.thin ? "currentColor" : "var(--link)"}
                    strokeWidth={s.thin ? 1.2 : 2.2}
                    strokeDasharray={s.dashed ? "6 5" : undefined}
                    strokeLinejoin="round"
                  />
                ),
              )}
            </g>
          ) : null}
        </svg>
      </div>
      <Controls>
        <button type="button" className="choice-option" aria-pressed={shown} onClick={() => setShown(!shown)}>
          {shown ? "Hide the sketch" : "Show the sketch"}
        </button>
      </Controls>
      <Readout>{shown ? set.note : "Draw it on paper first, then show the sketch."}</Readout>
    </Viz>
  );
}
