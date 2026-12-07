"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { fillEvenly, forcedFullest } from "@/lib/viz/proof";
import { Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * Objects put into boxes one at a time, each into the emptiest box, so the
 * boxes are filled as evenly as they can be. While there are no more objects
 * than boxes they can all be apart; the next one forces two into a box, and
 * in general the fullest box holds at least N / k, rounded up.
 */
export function Pigeonholes() {
  const [k, setK] = useState(4);
  const [n, setN] = useState(0);
  const max = 3 * k;
  const boxes = fillEvenly(k, n);
  const fullest = forcedFullest(k, n);
  const changeBoxes = (next: number) => {
    setK(next);
    setN((x) => Math.min(x, 3 * next));
  };
  const status =
    n === 0
      ? `${k} empty boxes. Add objects one at a time; each goes into the emptiest box.`
      : n <= k
        ? `${n} ${n === 1 ? "object" : "objects"} in ${k} boxes: they can all be apart, so nothing forces two into one box.`
        : `${n} objects in ${k} boxes: even spread as evenly as possible, some box holds ${fullest}, the first whole number at or above ${n} / ${k}. Any other arrangement only makes the fullest box fuller.`;

  return (
    <Figure
      kind="pigeonholes"
      title="The pigeonhole principle"
      description={
        <>
          A row of boxes, and objects added one at a time, each into the emptiest box, so that they
          are spread as evenly as they can be. Each box shows how many objects it holds. While there
          are no more objects than boxes they can all be apart; one more forces two into some box.
          The status gives the number the fullest box must hold, the number of objects divided by
          the number of boxes, rounded up.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Boxes" value={k} min={2} max={6} onChange={changeBoxes} />
      </ControlRow>
      <ControlRow>
        <Control disabled={n >= max} onClick={() => setN((x) => x + 1)}>
          Add an object
        </Control>
        <Control disabled={n === 0} onClick={() => setN(0)}>
          Start again
        </Control>
      </ControlRow>
      <ol
        className="mt-4 flex gap-1.5"
        aria-label={`${k} boxes`}
        data-testid="boxes"
        data-objects={n}
        data-fullest={Math.max(...boxes)}
      >
        {boxes.map((count, i) => (
          <li
            key={i}
            data-count={count}
            aria-label={`Box ${i + 1}: ${count} ${count === 1 ? "object" : "objects"}`}
            className={cn(
              "flex h-28 flex-1 flex-col-reverse items-center gap-1 border p-1.5",
              count >= 2 ? "border-focus" : "border-line",
            )}
          >
            <span className="font-mono text-small text-fg-secondary">{count}</span>
            {Array.from({ length: count }, (_, j) => (
              <span
                key={j}
                aria-hidden="true"
                className={cn("h-3 w-full", count >= 2 ? "bg-active" : "bg-fg-faint")}
              />
            ))}
          </li>
        ))}
      </ol>
      <VizStatus verdict={n === 0 ? "start" : n <= k ? "apart" : "forced"}>{status}</VizStatus>
    </Figure>
  );
}
