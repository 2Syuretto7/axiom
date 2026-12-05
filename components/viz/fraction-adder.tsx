"use client";

import { useState } from "react";
import { add, bars, compare, mediant, overCommon, show } from "@/lib/viz/fractions";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { FractionStrip } from "./fraction-strip";

/**
 * Adding two fractions by cutting both into pieces of one size, the least
 * common denominator, and counting the pieces together. The sum is shown
 * across as many wholes as it needs, and beside it the mediant, which adding
 * tops and bottoms would give instead.
 */
export function FractionAdder() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(3);
  const first = { n: a, d: b };
  const second = { n: c, d };
  const common = overCommon(first, second);
  const total = { n: common.f.n + common.g.n, d: common.d };
  const sum = add(first, second);
  const wrong = mediant(first, second);
  const size = compare(sum, { n: 1, d: 1 });
  const verdict = size === "less" ? "under-one" : size === "equal" ? "one" : "over-one";

  return (
    <Figure
      kind="fraction-adder"
      title="Fraction adder"
      description={
        <>
          Two fractions, each no more than 1, as shaded strips cut into the same number of equal
          parts, their least common denominator. Below them, the sum: the shaded parts of both
          counted together on strips of the same kind, running on into a second whole when the sum
          is more than 1.
        </>
      }
    >
      <ControlRow>
        <Stepper label="First numerator" value={a} min={1} max={b} onChange={setA} />
        <Stepper
          label="First denominator"
          value={b}
          min={2}
          max={8}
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
          max={8}
          onChange={(x) => {
            setD(x);
            setC((v) => Math.min(v, x));
          }}
        />
      </ControlRow>
      <div className="mt-5 space-y-2">
        <FractionStrip n={common.f.n} d={common.d} label={show(first)} testId="first" />
        <FractionStrip n={common.g.n} d={common.d} label={show(second)} testId="second" />
      </div>
      <div className="mt-4 space-y-2" data-testid="sum" data-wholes={bars(total).length}>
        {bars(total).map((parts, i) => (
          <FractionStrip
            key={i}
            n={parts.filter(Boolean).length}
            d={common.d}
            label={i === 0 ? "Sum" : ""}
            strong
          />
        ))}
      </div>
      <VizStatus verdict={verdict}>
        <span className="whitespace-nowrap font-mono">
          {show(first)} + {show(second)}
        </span>{" "}
        is{" "}
        <span className="whitespace-nowrap font-mono">
          {common.f.n}/{common.d} + {common.g.n}/{common.d} = {show(total)}
        </span>
        {sum.d !== total.d ? (
          <>
            , which is <span className="font-mono">{show(sum)}</span>
          </>
        ) : null}
        . Adding tops and bottoms would give <span className="font-mono">{show(wrong)}</span>
        {compare(wrong, sum) === "less" ? ", less than the sum." : "."}
      </VizStatus>
    </Figure>
  );
}
