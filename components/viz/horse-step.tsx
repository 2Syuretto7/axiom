"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { horseGroups } from "@/lib/viz/induction";
import { Stepper, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * The step of the proof that all horses are the same colour, for a group
 * of a chosen size: the group without its last horse, the group without its
 * first, and the horses they share. From two horses up the groups share
 * none, and the step breaks.
 */
export function HorseStep() {
  const [size, setSize] = useState(4);
  const { all, first, second, shared } = horseGroups(size);
  const k = size - 1;
  const status =
    shared.length === 0
      ? `From ${k} horse to ${size}: the group without the last is horse 1, and the group without the first is horse 2. They share no horse, so nothing ties their colours together, and the step from 1 to 2 fails.`
      : `From ${k} horses to ${size}: the two groups of ${k} share ${shared.length} ${shared.length === 1 ? "horse" : "horses"}, so both groups have that horse's colour, and the step works here. It is only the step from 1 to 2 that fails.`;

  const where = (h: number) =>
    first.includes(h) && second.includes(h)
      ? "both groups"
      : first.includes(h)
        ? "the first group only"
        : "the second group only";

  return (
    <Figure
      kind="horse-step"
      title="The horse step"
      description={
        <>
          A group of horses of a chosen size, numbered from 1. The step of the proof makes two
          smaller groups: the first leaves out the last horse, and the second leaves out the first
          horse. Each horse is marked with the groups it is in. The horses in both groups are what
          tie the colours together; with a group of 2 there are none.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Horses in the group" value={size} min={2} max={8} onChange={setSize} />
      </ControlRow>
      <ol
        className="mt-4 grid grid-cols-4 gap-1.5 sm:grid-cols-8"
        aria-label={`A group of ${size} horses`}
        data-testid="horses"
        data-shared={shared.length}
      >
        {all.map((h) => {
          const both = shared.includes(h);
          return (
            <li
              key={h}
              data-horse={h}
              data-group={both ? "both" : first.includes(h) ? "first" : "second"}
              aria-label={`Horse ${h}: in ${where(h)}`}
              className={cn(
                "flex h-14 flex-col items-center justify-center gap-0.5 border font-mono text-small",
                both ? "border-focus bg-active-fill text-active" : "border-line text-fg-secondary",
              )}
            >
              <span>{h}</span>
              <span aria-hidden="true" className="text-mono-label uppercase">
                {both ? "both" : first.includes(h) ? "first" : "second"}
              </span>
            </li>
          );
        })}
      </ol>
      <VizStatus verdict={shared.length === 0 ? "breaks" : "holds"}>{status}</VizStatus>
    </Figure>
  );
}
