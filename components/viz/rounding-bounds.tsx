"use client";

import { useState } from "react";
import {
  bounds,
  fixed,
  ROUNDING_UNITS,
  roundingVerdict,
  roundTo,
  trim,
  type RoundingTo,
} from "@/lib/viz/order";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

/** The number starts at 26.47, in hundredths, and stays from 10 to 99.99, so no bound is negative. */
const START = 2647;
const LEAST = 1000;
const MOST = 9999;

const TO: Record<RoundingTo, { label: string; phrase: string; places: 0 | 1 }> = {
  ten: { label: "Nearest ten", phrase: "to the nearest ten", places: 0 },
  whole: { label: "Nearest whole number", phrase: "to the nearest whole number", places: 0 },
  tenth: { label: "One decimal place", phrase: "to one decimal place", places: 1 },
};

/**
 * Rounding and its bounds: a number, the value it rounds to, and every
 * number that rounds to the same value, from the lower bound up to, but not
 * including, the upper. Nudging the number shows that the line between
 * rounding down and rounding up is sharp: halfway goes up, and the smallest
 * step below it goes down.
 */
export function RoundingBounds() {
  const [h, setH] = useState(START);
  const [to, setTo] = useState<RoundingTo>("tenth");
  const unit = ROUNDING_UNITS[to];
  const step = unit / 10;
  const r = roundTo(h, unit);
  const [lower, upper] = bounds(r, unit);
  const verdict = roundingVerdict(h, unit);
  const { phrase, places } = TO[to];
  // The line shows one unit either side of the rounded value.
  const left = r - unit;
  const at = (v: number) => ((v - left) / (2 * unit)) * 100;
  const shown = fixed(r, places);

  return (
    <Figure
      kind="rounding-bounds"
      title="What rounds to the same"
      description={
        <>
          A number line around a rounded value, with the stretch of numbers that round to it shaded:
          from the lower bound, which is included, up to the upper bound, which is not. A mark shows
          the number. Buttons nudge the number down or up by a tenth of the rounding unit, and the
          rounded value changes exactly when the number leaves the shaded stretch.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Round"
          options={(Object.keys(TO) as RoundingTo[]).map((key) => ({
            value: key,
            label: TO[key].label,
          }))}
          value={to}
          onChange={setTo}
        />
      </ControlRow>
      <ControlRow>
        <Control disabled={h - step < LEAST} onClick={() => setH(h - step)}>
          Nudge down
        </Control>
        <span className="font-mono text-body text-fg tabular-nums" data-testid="number">
          {trim(h)}
        </span>
        <Control disabled={h + step > MOST} onClick={() => setH(h + step)}>
          Nudge up
        </Control>
        <span className="font-mono text-small text-fg-secondary">Each nudge: {trim(step)}</span>
      </ControlRow>
      <div className="mt-8" aria-hidden="true">
        <div className="relative h-10 border-b border-fg-secondary">
          <span
            data-testid="stretch"
            data-lower={trim(lower)}
            data-upper={trim(upper)}
            className="absolute bottom-0 h-3 bg-active-fill"
            style={{ left: `${at(lower)}%`, width: `${at(upper) - at(lower)}%` }}
          />
          {[lower, r, upper].map((v, i) => (
            <span
              key={i}
              className="absolute bottom-0 h-4 w-px bg-fg-secondary"
              style={{ left: `${at(v)}%` }}
            />
          ))}
          <span
            data-testid="mark"
            className="absolute bottom-0 h-7 w-0.5 bg-accent-500"
            style={{ left: `${at(h)}%` }}
          />
        </div>
        <div className="relative mt-1 h-5 font-mono text-small text-fg-secondary">
          <span className="absolute -translate-x-1/2" style={{ left: `${at(lower)}%` }}>
            {trim(lower)}
          </span>
          <span className="absolute -translate-x-1/2 text-fg" style={{ left: `${at(r)}%` }}>
            {shown}
          </span>
          <span className="absolute -translate-x-1/2" style={{ left: `${at(upper)}%` }}>
            {trim(upper)}
          </span>
        </div>
      </div>
      <VizStatus verdict={verdict}>
        {verdict === "halfway" ? (
          <>
            <span className="font-mono">{trim(h)}</span> is exactly halfway, and by the usual rule
            it rounds up, to <span className="font-mono">{shown}</span>. The smallest step down
            rounds down instead: the line between them is sharp.{" "}
          </>
        ) : (
          <>
            <span className="font-mono">{trim(h)}</span> {phrase} is{" "}
            <span className="font-mono">{shown}</span>
            {verdict === "exact"
              ? ", itself"
              : verdict === "up"
                ? ", rounding up"
                : ", rounding down"}
            .{" "}
          </>
        )}
        Every number from <span className="font-mono">{trim(lower)}</span> up to, but not including,{" "}
        <span className="font-mono">{trim(upper)}</span> rounds to{" "}
        <span className="font-mono">{shown}</span>, so rounding {phrase} moves a number by at most{" "}
        <span className="font-mono">{trim(unit / 2)}</span>.
      </VizStatus>
    </Figure>
  );
}
