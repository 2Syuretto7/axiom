"use client";

import { useState } from "react";
import { compare, lowest, mediant, overCommon, show, SYMBOL } from "@/lib/viz/fractions";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { FractionStrip } from "./fraction-strip";

type View = "common" | "mediant";

/**
 * Two fractions compared by cutting them into pieces of one size: both are
 * rewritten over their least common denominator, and the one with more
 * pieces is larger. The other view adds tops and adds bottoms, and shows the
 * mediant landing between the two.
 */
export function FractionCompare() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(8);
  const [c, setC] = useState(7);
  const [d, setD] = useState(12);
  const [view, setView] = useState<View>("common");
  const first = { n: a, d: b };
  const second = { n: c, d };
  const order = compare(first, second);
  const common = overCommon(first, second);
  const middle = mediant(first, second);
  const middleLowest = lowest(middle);

  return (
    <Figure
      kind="fraction-compare"
      title="Fraction compare"
      description={
        <>
          Two fractions, each no more than 1, as shaded strips of the same length. In the common
          denominator view, both strips are cut into the same number of equal parts, the least
          common denominator, so the fraction with more parts shaded is the larger. In the mediant
          view, a third strip between them shows the fraction made by adding the two numerators and
          adding the two denominators.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First numerator" value={a} min={1} max={b} onChange={setA} />
        <Stepper
          label="First denominator"
          value={b}
          min={2}
          max={12}
          onChange={(x) => {
            setB(x);
            setA((v) => Math.min(v, x));
          }}
        />
      </ControlRow>
      <ControlRow>
        <Stepper label="Second numerator" value={c} min={1} max={d} onChange={setC} />
        <Stepper
          label="Second denominator"
          value={d}
          min={2}
          max={12}
          onChange={(x) => {
            setD(x);
            setC((v) => Math.min(v, x));
          }}
        />
      </ControlRow>
      <div className="mt-4">
        <Choice
          label="Show"
          value={view}
          options={[
            { value: "common", label: "Common denominator" },
            { value: "mediant", label: "Mediant" },
          ]}
          onChange={setView}
        />
      </div>
      {view === "common" ? (
        <div className="mt-5 space-y-2">
          <FractionStrip n={common.f.n} d={common.d} label={show(first)} testId="first" />
          <FractionStrip n={common.g.n} d={common.d} label={show(second)} testId="second" />
        </div>
      ) : (
        <div className="mt-5 space-y-2">
          <FractionStrip n={a} d={b} label={show(first)} testId="first" />
          <FractionStrip n={middle.n} d={middle.d} label={show(middle)} strong testId="mediant" />
          <FractionStrip n={c} d={d} label={show(second)} testId="second" />
        </div>
      )}
      {view === "common" ? (
        <VizStatus verdict={order}>
          Over the least common denominator, {common.d},{" "}
          <span className="whitespace-nowrap font-mono">
            {show(first)} = {common.f.n}/{common.d}
          </span>{" "}
          and{" "}
          <span className="whitespace-nowrap font-mono">
            {show(second)} = {common.g.n}/{common.d}
          </span>
          , so{" "}
          <span className="whitespace-nowrap font-mono">
            {show(first)} {SYMBOL[order]} {show(second)}
          </span>
          .
        </VizStatus>
      ) : (
        <VizStatus verdict={order === "equal" ? "mediant-equal" : "mediant-between"}>
          The mediant is{" "}
          <span className="whitespace-nowrap font-mono">
            ({a} + {c})/({b} + {d}) = {show(middle)}
          </span>
          {middleLowest.d !== middle.d ? (
            <>
              , which is <span className="font-mono">{show(middleLowest)}</span>
            </>
          ) : null}
          .{" "}
          {order === "equal" ? (
            <>The two fractions are equal, and the mediant equals both.</>
          ) : (
            <>It lies strictly between the two fractions, but it is not their sum.</>
          )}
        </VizStatus>
      )}
    </Figure>
  );
}
