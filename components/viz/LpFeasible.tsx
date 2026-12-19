"use client";

import { useState } from "react";
import { Choice, Controls, Readout, Stepper, Viz } from "./parts";
import { Plot, fmt } from "./plot";
import { formSum } from "./conic";
import { clipHalfPlane, type P2 } from "./hull";

type Key = "diet" | "two" | "small" | "empty";
/** Each constraint is a·x ≤ c; "≥" constraints are stored with signs reversed. */
type Con = { a: P2; c: number; text: string };
const PROBLEMS: Record<Key, { label: string; cons: Con[] }> = {
  diet: {
    label: "x + 2y ≥ 4",
    cons: [{ a: [-1, -2], c: -4, text: "x + 2y ≥ 4" }],
  },
  two: {
    label: "two constraints",
    cons: [
      { a: [-1, -2], c: -6, text: "x + 2y ≥ 6" },
      { a: [-2, -1], c: -6, text: "2x + y ≥ 6" },
    ],
  },
  small: {
    label: "x + 2y ≤ 4",
    cons: [{ a: [1, 2], c: 4, text: "x + 2y ≤ 4" }],
  },
  empty: {
    label: "an empty set",
    cons: [
      { a: [2, 5], c: 3, text: "2x + 5y ≤ 3" },
      { a: [-3, 8], c: -5, text: "−3x + 8y ≤ −5" },
    ],
  },
};
const BOX = 9;

/** Strang 8.1 (feasible sets, cost functions, the three cases of a linear program): the region cut out by linear inequalities and x, y ≥ 0, and the corner where a linear cost is smallest or largest. */
export function LpFeasible() {
  const [key, setKey] = useState<Key>("diet");
  const [c1, setC1] = useState(2);
  const [c2, setC2] = useState(3);
  const [goal, setGoal] = useState<"min" | "max">("min");
  const prob = PROBLEMS[key];
  let poly: P2[] = [
    [0, 0],
    [BOX, 0],
    [BOX, BOX],
    [0, BOX],
  ];
  for (const k of prob.cons) poly = clipHalfPlane(poly, k.a, k.c);
  const empty = poly.length < 3;
  const cost = (p: P2) => c1 * p[0] + c2 * p[1];
  const vals = poly.map(cost);
  const best = empty
    ? 0
    : goal === "min"
      ? Math.min(...vals)
      : Math.max(...vals);
  const arg = poly.filter((p, i) => Math.abs(vals[i] - best) < 1e-9);
  // the true region is unbounded in the direction of the cost when the best point sits on the artificial box
  const onBox = arg.some((p) => p[0] > BOX - 1e-9 || p[1] > BOX - 1e-9);
  const zero = c1 === 0 && c2 === 0;
  const pt = (p: P2) => `(${fmt(p[0], 2)}, ${fmt(p[1], 2)})`;
  // level line through the optimum: c1 x + c2 y = best
  const v0 = arg[0];
  const along = (t: number): P2 =>
    v0 ? [v0[0] - c2 * t, v0[1] + c1 * t] : [0, 0];
  const unboundedRegion = poly.some(
    (p) => p[0] > BOX - 1e-9 || p[1] > BOX - 1e-9,
  );

  return (
    <Viz label="Feasible sets and the best corner">
      <Controls>
        <Choice
          label="constraints"
          options={(Object.keys(PROBLEMS) as Key[]).map((k) => ({
            value: k,
            label: PROBLEMS[k].label,
          }))}
          value={key}
          onChange={setKey}
        />
      </Controls>
      <Controls>
        <Choice
          label="goal"
          options={[
            { value: "min" as const, label: "minimise" },
            { value: "max" as const, label: "maximise" },
          ]}
          value={goal}
          onChange={setGoal}
        />
        <Stepper
          label="cost of x"
          value={c1}
          min={-3}
          max={4}
          step={1}
          onChange={setC1}
        />
        <Stepper
          label="cost of y"
          value={c2}
          min={-3}
          max={4}
          step={1}
          onChange={setC2}
        />
      </Controls>
      <Plot
        xmin={-1}
        xmax={BOX}
        ymin={-1}
        ymax={BOX}
        width={380}
        height={380}
        label="the feasible set of the inequalities with x and y nonnegative, and the cost line through the best corner"
      >
        {(s) => (
          <>
            {!empty && (
              <polygon
                points={poly.map((p) => `${s.x(p[0])},${s.y(p[1])}`).join(" ")}
                fill="var(--link)"
                fillOpacity={0.15}
                stroke="var(--link)"
                strokeWidth={1.5}
              />
            )}
            {!empty && !zero && !onBox && (
              <>
                <line
                  x1={s.x(along(-30)[0])}
                  y1={s.y(along(-30)[1])}
                  x2={s.x(along(30)[0])}
                  y2={s.y(along(30)[1])}
                  stroke="var(--error)"
                  strokeWidth={2}
                />
                {arg.length === 2 && (
                  <line
                    x1={s.x(arg[0][0])}
                    y1={s.y(arg[0][1])}
                    x2={s.x(arg[1][0])}
                    y2={s.y(arg[1][1])}
                    stroke="var(--success)"
                    strokeWidth={6}
                  />
                )}
                {arg.map((p, i) => (
                  <circle
                    key={i}
                    cx={s.x(p[0])}
                    cy={s.y(p[1])}
                    r={6}
                    fill="var(--success)"
                  />
                ))}
              </>
            )}
          </>
        )}
      </Plot>
      <Readout>
        Constraints: {prob.cons.map((k) => k.text).join(", ")}, x ≥ 0, y ≥ 0.{" "}
        {empty ? (
          <>
            No point satisfies them all: the feasible set is empty, and there is
            nothing to optimise.
          </>
        ) : zero ? (
          <>With zero cost every feasible point is optimal.</>
        ) : onBox ? (
          <>
            The feasible set runs off to infinity in a direction where{" "}
            {formSum(
              [
                [c1, "x"],
                [c2, "y"],
              ],
              (v) => fmt(v, 0),
            )}{" "}
            keeps {goal === "min" ? "falling" : "rising"}: the problem is
            unbounded and has no optimal point.
          </>
        ) : (
          <>
            The {goal === "min" ? "smallest" : "largest"} cost{" "}
            {formSum(
              [
                [c1, "x"],
                [c2, "y"],
              ],
              (v) => fmt(v, 0),
            )}{" "}
            = {fmt(best, 2)} is reached{" "}
            {arg.length === 1
              ? `at the corner ${pt(arg[0])}`
              : `along the whole edge from ${pt(arg[0])} to ${pt(arg[1])}`}
            . The red cost line has swept {goal === "min" ? "up" : "out"} until
            it last touches the set.
            {unboundedRegion
              ? " The set itself is unbounded, but not in a direction that helps the cost."
              : ""}
          </>
        )}
      </Readout>
    </Viz>
  );
}
