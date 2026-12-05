"use client";

import { useState } from "react";
import { cut, inLowestTerms, lowest, show } from "@/lib/viz/fractions";
import { ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";
import { FractionStrip } from "./fraction-strip";

/**
 * Equivalent fractions as the same amount cut more finely: the top strip
 * shows n/d, and the bottom strip cuts every one of its parts into k pieces.
 * There are k times as many parts and k times as many taken, and the shaded
 * length does not move.
 */
export function EquivalentBars() {
  const [n, setN] = useState(3);
  const [d, setD] = useState(4);
  const [k, setK] = useState(2);
  const finer = cut({ n, d }, k);
  const simplest = lowest({ n, d });
  const changeD = (next: number) => {
    setD(next);
    setN((x) => Math.min(x, next));
  };

  return (
    <Figure
      kind="equivalent-bars"
      title="Equivalent bars"
      description={
        <>
          Two strips of the same length. The top one is cut into as many equal parts as the
          denominator, with as many shaded as the numerator. The bottom one is the same strip with
          every part cut again into the chosen number of pieces, so it has that many times as many
          parts and that many times as many shaded. The shaded length is the same in both.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Numerator" value={n} min={0} max={d} onChange={setN} />
        <Stepper label="Denominator" value={d} min={1} max={6} onChange={changeD} />
        <Stepper label="Cut each part into" value={k} min={1} max={5} onChange={setK} />
      </ControlRow>
      <div className="mt-5 space-y-2">
        <FractionStrip n={n} d={d} label={show({ n, d })} testId="coarse" />
        <FractionStrip n={finer.n} d={finer.d} label={show(finer)} testId="fine" />
      </div>
      <VizStatus verdict={k === 1 ? "uncut" : "cut"}>
        {k === 1 ? (
          <>
            <span className="font-mono">{show({ n, d })}</span>, with every part left whole.
          </>
        ) : (
          <>
            <span className="whitespace-nowrap font-mono">
              {show({ n, d })} = {show(finer)}
            </span>
            : cutting each of the {d} parts into {k} pieces makes {finer.d} parts, and the {n} taken
            become {finer.n}. The shaded length does not change.
          </>
        )}{" "}
        {inLowestTerms({ n, d }) ? (
          <>
            <span className="font-mono">{show({ n, d })}</span> is in lowest terms.
          </>
        ) : (
          <>
            In lowest terms it is <span className="font-mono">{show(simplest)}</span>.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
