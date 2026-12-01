"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  bundleAll,
  bundleOnce,
  digits,
  isNumeral,
  loose,
  placeName,
  total,
  unbundleOnce,
  type Places,
} from "@/lib/viz/place-value";
import { Choice, Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

const MAX = 40;
const BASE_WORD: Record<number, string> = { 10: "ten", 5: "five", 2: "two" };

function list(parts: string[]) {
  return parts.length <= 1
    ? parts.join("")
    : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

/**
 * Bundle and unbundle blocks in bases 10, 5 and 2. Every bundle of `base`
 * blocks becomes one block of the next place to the left; once no place has
 * `base` or more, the counts in the places are the digits of the numeral.
 */
export function BaseExplorer({ start = 23 }: { start?: number }) {
  const [n, setN] = useState(start);
  const [places, setPlaces] = useState<Places>(() => loose(10, start, MAX));
  const base = places.base;
  const done = isNumeral(places);

  const reset = (count: number, b: number) => {
    setN(count);
    setPlaces(loose(b, count, MAX));
  };
  const next = bundleOnce(places);
  const back = unbundleOnce(places);
  const named = places.counts
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c > 0)
    .reverse()
    .map(
      ({ c, i }) => `${c} ${c === 1 ? placeName(base, i).replace(/s$/, "") : placeName(base, i)}`,
    );

  return (
    <Figure
      kind="base-explorer"
      title="Base explorer"
      description={
        <>
          Columns for the places of a base, the largest on the left. Each square is one block of its
          place. Bundling takes as many blocks as the base from one column and puts one block in the
          next column to the left; unbundling does the reverse. The number of things never changes.
          When no column holds as many blocks as the base, the counts read from left to right are
          the numeral in that base.
        </>
      }
    >
      <ControlRow>
        <Stepper label="How many" value={n} min={0} max={MAX} onChange={(v) => reset(v, base)} />
        <Choice
          label="Base"
          value={base}
          options={[10, 5, 2].map((b) => ({ value: b, label: String(b) }))}
          onChange={(b) => reset(n, b)}
        />
      </ControlRow>

      <div
        className="mt-5 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${places.counts.length}, minmax(0, 1fr))` }}
        data-testid="places"
      >
        {[...places.counts.keys()].reverse().map((i) => {
          const c = places.counts[i];
          return (
            <div
              key={i}
              data-place={i}
              data-count={c}
              className={cn(
                "flex min-h-32 flex-col border p-1.5",
                c >= base ? "border-warning" : "border-line",
              )}
            >
              <p
                className="truncate font-mono text-mono-label text-fg-faint"
                title={placeName(base, i)}
              >
                {base ** i}s
              </p>
              <p className="font-mono text-h5 text-fg tabular-nums">{c}</p>
              <div aria-hidden="true" className="mt-1 flex flex-wrap content-start gap-0.5">
                {Array.from({ length: c }, (_, k) => (
                  <span key={k} className="size-2 bg-fg-secondary" />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <VizStatus verdict={done ? "numeral" : "bundling"}>
        {done ? (
          <>
            In base {base}, {total(places)} {total(places) === 1 ? "thing is" : "things are"}{" "}
            {named.length ? list(named) : "nothing at all"}. Written in base {BASE_WORD[base]}:{" "}
            <span className="whitespace-nowrap font-mono">{digits(places)}</span>.
          </>
        ) : (
          <>
            Some column holds {base} or more. Bundle each {base} into one block of the next place
            until none does.
          </>
        )}
      </VizStatus>
      <ControlRow>
        <Control disabled={!next} onClick={() => next && setPlaces(next)}>
          Bundle
        </Control>
        <Control disabled={!next} onClick={() => setPlaces(bundleAll(places))}>
          Bundle all
        </Control>
        <Control disabled={!back} onClick={() => back && setPlaces(back)}>
          Unbundle
        </Control>
        <Control onClick={() => reset(n, base)}>Start again</Control>
      </ControlRow>
    </Figure>
  );
}
