"use client";

import { useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { BAG_SIZE, BLUE, TOP, bag, draw, generator, share } from "@/lib/viz/sampling";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type From = "anywhere" | "top";

const percent = (x: number) => `${Math.round(x * 100)}%`;

/**
 * Estimate the share of blue counters in a bag by drawing a sample. Larger
 * samples settle near the truth; a sample drawn only from the top, where the
 * lighter blue counters have risen, settles near the wrong answer however
 * large it grows.
 */
export function SampleDrawer() {
  const contents = useMemo(() => bag(), []);
  const random = useRef(generator(2024));
  const [from, setFrom] = useState<From>("anywhere");
  const [drawn, setDrawn] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const pool = from === "top" ? TOP : BAG_SIZE;
  const left = pool - drawn.length;
  const blue = drawn.filter((i) => contents[i]).length;

  const take = (count: number) => {
    const picked = draw(contents, new Set(drawn), count, from, random.current);
    setDrawn((d) => [...d, ...picked]);
  };
  const empty = () => {
    setDrawn([]);
    setRevealed(false);
    random.current = generator(2024);
  };

  return (
    <Figure
      kind="sample-drawer"
      title="Sample drawer"
      description={
        <>
          A bag of {BAG_SIZE} counters, some blue and the rest grey, in an unknown mix. Drawing
          counters, without putting them back, gives a sample, and the share of blue in the sample
          is an estimate of the share in the bag. Small samples can be far off; larger ones settle
          near the truth. But the blue counters are lighter and have risen to the top, so drawing
          only from the top of the bag gives a sample that is not like the whole, and its estimate
          stays too high however many are drawn. Looking in the bag shows the true share.
        </>
      }
    >
      <Choice
        label="Draw from"
        value={from}
        options={[
          { value: "anywhere" as From, label: "Anywhere in the bag" },
          { value: "top" as From, label: "Only the top" },
        ]}
        onChange={(f) => {
          setFrom(f);
          setDrawn([]);
          setRevealed(false);
          random.current = generator(2024);
        }}
      />
      <ul
        className="mt-5 flex min-h-8 flex-wrap gap-1"
        aria-label="Counters drawn"
        data-testid="drawn"
        data-count={drawn.length}
        data-blue={blue}
      >
        {drawn.map((i) => (
          <li
            key={i}
            aria-hidden="true"
            className={cn(
              "size-4 border",
              contents[i] ? "border-accent-500 bg-accent-500" : "border-fg-faint bg-raised",
            )}
          />
        ))}
      </ul>
      <VizStatus verdict={revealed ? "revealed" : drawn.length === 0 ? "empty" : "sampling"}>
        {drawn.length === 0
          ? "No counters drawn yet."
          : `${blue} of ${drawn.length} drawn are blue: an estimate of ${percent(share(contents, drawn))}.`}{" "}
        {revealed
          ? `In the whole bag, ${BLUE} of ${BAG_SIZE} are blue: ${percent(BLUE / BAG_SIZE)}.`
          : null}
      </VizStatus>
      <ControlRow>
        <Control onClick={() => take(5)} disabled={left === 0}>
          Draw 5
        </Control>
        <Control onClick={() => take(20)} disabled={left === 0}>
          Draw 20
        </Control>
        <Control onClick={() => setRevealed(true)} disabled={revealed}>
          Look in the bag
        </Control>
        <Control onClick={empty} disabled={drawn.length === 0 && !revealed}>
          Put them back
        </Control>
      </ControlRow>
    </Figure>
  );
}
