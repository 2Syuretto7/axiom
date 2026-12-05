"use client";

import { useState } from "react";
import { abs, bracketed, distance, signed, triangle } from "@/lib/viz/integers";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { IntegerLine } from "./integer-line";

type Show = "apart" | "sum";

/**
 * Absolute value as distance. Two integers on the line, and how far apart
 * they are, whichever is subtracted from which; or their sum set beside the
 * sum of their sizes, which is never smaller, and equal exactly when the
 * signs do not differ.
 */
export function DistanceLine({ first = -3, second = 5 }: { first?: number; second?: number }) {
  const [a, setA] = useState(first);
  const [b, setB] = useState(second);
  const [show, setShow] = useState<Show>("apart");
  const d = distance(a, b);
  const t = triangle(a, b);
  const verdict = show === "apart" ? "apart" : t.equal ? "equal" : "less";

  return (
    <Figure
      kind="distance-line"
      title="Distance on the line"
      description={
        <>
          An integer number line from −18 to 18. In the first view, two numbers are marked and the
          stretch between them is drawn thick: its length is the absolute value of their difference,
          taken either way round. In the second view, the thick stretch runs from 0 to the sum, and
          the sum of the sizes is set beside it: the two are equal when the numbers do not have
          opposite signs, and otherwise the moves partly cancel and the sum is nearer 0.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First number" value={a} min={-9} max={9} onChange={setA} />
        <Stepper label="Second number" value={b} min={-9} max={9} onChange={setB} />
      </ControlRow>
      <div className="mt-4">
        <Choice
          label="Show"
          value={show}
          options={[
            { value: "apart", label: "Distance apart" },
            { value: "sum", label: "Sum and sizes" },
          ]}
          onChange={setShow}
        />
      </div>
      <div className="mt-5">
        <IntegerLine
          min={-18}
          max={18}
          points={show === "apart" ? (a === b ? [a] : [a, b]) : [a + b]}
          span={show === "apart" ? [a, b] : [0, a + b]}
          label={
            show === "apart"
              ? `${signed(a)} and ${signed(b)}, ${d} apart.`
              : `The sum ${signed(a + b)}, ${t.sum} from zero.`
          }
        />
      </div>
      <VizStatus verdict={verdict}>
        {show === "apart" ? (
          <>
            <span className="whitespace-nowrap font-mono">
              |{signed(a)} − {bracketed(b)}| = |{signed(b)} − {bracketed(a)}| = {d}
            </span>
            : the two points are {d} {d === 1 ? "step" : "steps"} apart.
          </>
        ) : (
          <>
            <span className="whitespace-nowrap font-mono">
              |{signed(a)} + {bracketed(b)}| = {t.sum}
            </span>{" "}
            and{" "}
            <span className="whitespace-nowrap font-mono">
              |{signed(a)}| + |{signed(b)}| = {abs(a) + abs(b)}
            </span>
            .{" "}
            {t.equal
              ? "They are equal: the numbers do not have opposite signs, so the moves add up."
              : `The sum is ${t.sizes - t.sum} nearer 0: the signs differ, so the moves partly cancel.`}
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
