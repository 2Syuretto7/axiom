"use client";

import { useState } from "react";
import { FUTURES, place, survives, survivors } from "@/lib/viz/numbers";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const CELL = 16;

/**
 * 256 possible futures, and a chain of four links. Each link holds in the
 * same share of the futures that reach it, so the futures left shrink by that
 * share at every link: likely links can make an unlikely chain.
 */
export function SlopeWalker() {
  const [links, setLinks] = useState(0);
  const [keep, setKeep] = useState<3 | 2>(3);
  const count = survivors(links, keep);
  const verdict = count * 2 > FUTURES ? "likely" : count * 2 === FUTURES ? "even" : "unlikely";

  return (
    <Figure
      kind="slope-walker"
      title="Slope walker"
      description={
        <>
          256 dots, one for each possible future, all starting from the first step of a slope. Each
          link of the chain holds in the same share of the futures that reach it, three in four or
          one in two. Futures that reach the current link are filled; the rest are hollow. After
          four links that each hold three times in four, 81 of the 256 futures are left, fewer than
          one in three.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Links" value={links} min={0} max={4} onChange={setLinks} />
        <Choice
          label="Each link holds"
          value={keep}
          options={[
            { value: 3, label: "3 in 4" },
            { value: 2, label: "1 in 2" },
          ]}
          onChange={setKeep}
        />
      </ControlRow>
      <div className="mt-5 flex justify-center">
        <svg
          aria-hidden="true"
          data-testid="futures"
          data-left={count}
          width={16 * CELL}
          height={16 * CELL}
          viewBox={`0 0 ${16 * CELL} ${16 * CELL}`}
          className="block h-auto max-w-full"
        >
          {Array.from({ length: FUTURES }, (_, f) => {
            const { col, row } = place(f);
            const on = survives(f, links, keep);
            return (
              <circle
                key={f}
                cx={col * CELL + CELL / 2}
                cy={row * CELL + CELL / 2}
                r={CELL / 2 - 3}
                strokeWidth={1}
                className={on ? "fill-fg stroke-fg" : "fill-canvas stroke-fg-faint"}
              />
            );
          })}
        </svg>
      </div>
      <VizStatus verdict={verdict}>
        {links === 0
          ? `All ${FUTURES} futures start with the first step. Each link ahead holds in ${keep === 3 ? "3 of every 4" : "1 of every 2"} futures that reach it.`
          : `After ${links} ${links === 1 ? "link" : "links"}, ${count} of the ${FUTURES} futures are left. ${
              verdict === "likely"
                ? "Reaching this far is still more likely than not."
                : verdict === "even"
                  ? "Reaching this far is an even chance."
                  : `Reaching this far is less likely than not, though each link on its own was ${keep === 3 ? "likely" : "an even chance"}.`
            }`}
      </VizStatus>
    </Figure>
  );
}
