"use client";

import { useState } from "react";
import { bars, mixed, show } from "@/lib/viz/fractions";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { FractionStrip } from "./fraction-strip";

/**
 * A fraction as equal parts of a whole: a strip cut into as many equal parts
 * as the denominator, with as many shaded as the numerator. Past the
 * denominator the shading runs on into a second whole, and a third, which is
 * an improper fraction and its mixed number. The denominator never reaches 0,
 * since a whole cannot be cut into no parts.
 */
export function FractionBar() {
  const [n, setN] = useState(3);
  const [d, setD] = useState(4);
  const wholes = bars({ n, d });
  const { whole, part } = mixed({ n, d });
  const verdict = n === 0 ? "zero" : n < d ? "proper" : n % d === 0 ? "whole" : "improper";

  return (
    <Figure
      kind="fraction-bar"
      title="Fraction bar"
      description={
        <>
          Strips, each one whole, cut into as many equal parts as the denominator, with as many
          parts shaded as the numerator. When the numerator is larger than the denominator, the
          shading fills one whole and runs on into the next. The denominator stops at 1, because a
          whole cannot be cut into no parts.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Numerator" value={n} min={0} max={12} onChange={setN} />
        <Stepper label="Denominator" value={d} min={1} max={12} onChange={setD} />
      </ControlRow>
      <div className="mt-5 space-y-2" data-testid="wholes" data-wholes={wholes.length}>
        {wholes.map((parts, i) => (
          <FractionStrip
            key={i}
            n={parts.filter(Boolean).length}
            d={d}
            label={wholes.length > 1 ? `Whole ${i + 1}` : undefined}
          />
        ))}
      </div>
      <VizStatus verdict={verdict}>
        {verdict === "zero" ? (
          <>
            <span className="font-mono">{show({ n, d })}</span>: none of the {d} parts is taken, so
            it is 0.
          </>
        ) : verdict === "proper" ? (
          <>
            <span className="font-mono">{show({ n, d })}</span>: {n} of {d} equal parts. Sharing {n}{" "}
            {n === 1 ? "whole" : "wholes"} among {d} gives each{" "}
            <span className="font-mono">{show({ n, d })}</span>, and{" "}
            <span className="whitespace-nowrap font-mono">
              {d} × {show({ n, d })} = {n}
            </span>
            .
          </>
        ) : verdict === "whole" && d === 1 ? (
          <>
            <span className="font-mono">
              {n}/{d}
            </span>
            : each whole is left as one part, so {n} parts make exactly {whole}{" "}
            {whole === 1 ? "whole" : "wholes"}.
          </>
        ) : verdict === "whole" ? (
          <>
            <span className="font-mono">{show({ n, d })}</span>: {n} parts of size{" "}
            <span className="font-mono">1/{d}</span>, exactly {whole}{" "}
            {whole === 1 ? "whole" : "wholes"}.
          </>
        ) : (
          <>
            <span className="font-mono">{show({ n, d })}</span>: {n} parts of size{" "}
            <span className="font-mono">1/{d}</span>, which is {whole}{" "}
            {whole === 1 ? "whole" : "wholes"} and <span className="font-mono">{show(part)}</span>{" "}
            more, since {n} ÷ {d} is {whole} remainder {part.n}.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
