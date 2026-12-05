"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import {
  PLACE_NAMES,
  PLACES,
  fitsAfter,
  placeDigits,
  shift,
  written,
  type Scaled,
} from "@/lib/viz/rationals";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

const NUMBERS: Record<string, Scaled> = {
  "3.47": { m: 347, p: -2 },
  "0.052": { m: 52, p: -3 },
  "12.5": { m: 125, p: -1 },
};

/**
 * A column's head is what one in that place is worth: 100, 10 and 1, then
 * 1/10, 1/100 and 1/1000 as stacked fractions, narrow enough for a phone.
 * The full names are read out.
 */
function Head({ place }: { place: number }) {
  if (place >= 0) return <>{10 ** place}</>;
  return (
    <span className="inline-flex flex-col items-center leading-tight">
      <span>1</span>
      <span className="border-t border-fg-secondary">{10 ** -place}</span>
    </span>
  );
}

/**
 * Multiplying and dividing by 10 on a place value chart: every digit moves
 * one place, to a place worth ten times as much or a tenth as much, and the
 * point stays where the ones end.
 */
export function PlaceValueChart() {
  const [start, setStart] = useState("3.47");
  const [moved, setMoved] = useState(0);
  const base = NUMBERS[start];
  const now = shift(base, moved);
  const digits = placeDigits(now);
  const verdict = moved > 0 ? "times" : moved < 0 ? "divided" : "start";
  const factor = 10 ** Math.abs(moved);

  return (
    <Figure
      kind="place-value-chart"
      title="Place value chart"
      description={
        <>
          A chart with six places, from hundreds down to thousandths, and the point after the ones.
          A number&apos;s digits sit in the places. Multiplying by 10 moves every digit one place to
          the left, and dividing by 10 moves every digit one place to the right; the point stays
          where it is.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Number"
          options={Object.keys(NUMBERS).map((k) => ({ value: k, label: k }))}
          value={start}
          onChange={(next) => {
            setStart(next);
            setMoved(0);
          }}
        />
      </ControlRow>
      <ControlRow>
        <Control
          label="Multiply by 10"
          disabled={!fitsAfter(now, 1)}
          onClick={() => setMoved((k) => k + 1)}
        >
          × 10
        </Control>
        <Control
          label="Divide by 10"
          disabled={!fitsAfter(now, -1)}
          onClick={() => setMoved((k) => k - 1)}
        >
          ÷ 10
        </Control>
      </ControlRow>
      <table className="mt-5 w-full table-fixed border-collapse text-center" data-testid="chart">
        <thead>
          <tr>
            {PLACES.map((place) => (
              <th
                key={place}
                scope="col"
                className={cn(
                  "border border-line px-1 py-1 font-mono text-small font-normal text-fg-secondary",
                  place === -1 && "border-l-2 border-l-fg",
                )}
              >
                <abbr title={PLACE_NAMES[place]} className="no-underline">
                  <Head place={place} />
                </abbr>
                <span className="sr-only">{PLACE_NAMES[place]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {PLACES.map((place) => {
              const d = digits.get(place);
              return (
                <td
                  key={place}
                  data-place={place}
                  data-digit={d ?? ""}
                  className={cn(
                    "h-12 border border-line font-mono text-body tabular-nums",
                    place === -1 && "border-l-2 border-l-fg",
                    d !== undefined ? "text-fg" : "text-fg-faint",
                  )}
                >
                  {d ?? ""}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
      <p className="mt-2 font-mono text-small text-fg-secondary">
        The thick line, between the ones and the tenths, is the point.
      </p>
      <VizStatus verdict={verdict}>
        {moved === 0 ? (
          <>
            <span className="font-mono">{written(base)}</span> has its digits in{" "}
            {[...digits.keys()]
              .sort((a, b) => b - a)
              .map((place) => PLACE_NAMES[place].toLowerCase())
              .join(", ")}
            .
          </>
        ) : (
          <>
            <span className="whitespace-nowrap font-mono">
              {written(base)} {moved > 0 ? "×" : "÷"} {factor} = {written(now)}
            </span>
            : every digit moved {Math.abs(moved) === 1 ? "one place" : `${Math.abs(moved)} places`}{" "}
            to the {moved > 0 ? "left" : "right"}, to a place worth{" "}
            {moved > 0
              ? `${factor === 10 ? "ten" : factor} times as much`
              : `${factor === 10 ? "a tenth" : `1/${factor}`} as much`}
            .
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
