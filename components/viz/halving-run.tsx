"use client";

import { useState } from "react";
import { HEAD_START, chase, grouped, halving } from "@/lib/viz/zeno";
import { Choice, Control, ControlRow, VizStatus } from "./controls";
import { Figure } from "./figure";

type Race = "runner" | "achilles";

/** Enough stages to pass a millionth; Achilles' gaps stay readable on a phone. */
const MOST: Record<Race, number> = { runner: 20, achilles: 8 };

/** The track drawn for Achilles, in metres: a little past where he draws level. */
const TRACK = 120;

/** The landmark the part left has fallen below, if any. */
function passed(below: number): string {
  if (below >= 6) return "less than a millionth";
  if (below >= 3) return "less than a thousandth";
  return "";
}

/**
 * Zeno's two races, stage by stage. The runner covers half of what is left
 * at each stage: what is left never reaches nothing, yet the stages never
 * add up to more than the track. Achilles, ten times as fast, runs to where
 * the tortoise was: the gap shrinks tenfold each stage, and the distances
 * add up to 111 1/9 m, where he draws level.
 */
export function HalvingRun() {
  const [race, setRace] = useState<Race>("runner");
  const [n, setN] = useState(0);
  const h = halving(n);
  const c = chase(n);
  const verdict = n === 0 ? "start" : "short";

  const marks =
    race === "runner"
      ? [{ key: "runner", label: "R", at: (h.covered / h.whole) * 100 }]
      : [
          { key: "achilles", label: "A", at: (c.runMetres / TRACK) * 100 },
          { key: "tortoise", label: "T", at: ((c.runMetres + c.gapMetres) / TRACK) * 100 },
        ];

  return (
    <Figure
      kind="halving-run"
      title="Halving the distance"
      description={
        <>
          Two of Zeno&apos;s races, taken one stage at a time. In the first, a runner covers half of
          what is left of a track at each stage: after n stages, 1 over 2 to the power n of the
          track is left. In the second, Achilles gives a tortoise a 100 m start and runs ten times
          as fast, and each stage takes him to where the tortoise was. A line shows where each
          runner is, and the status says how far has been covered and how much is left.
        </>
      }
    >
      <ControlRow>
        <Choice
          label="Race"
          options={[
            { value: "runner" as Race, label: "The runner" },
            { value: "achilles" as Race, label: "Achilles and the tortoise" },
          ]}
          value={race}
          onChange={(next) => {
            setRace(next);
            setN(0);
          }}
        />
      </ControlRow>
      <ControlRow>
        <Control disabled={n >= MOST[race]} onClick={() => setN(n + 1)}>
          Next stage
        </Control>
        <Control disabled={n === 0} onClick={() => setN(0)}>
          Start again
        </Control>
      </ControlRow>
      <p
        className="mt-5 font-mono text-small text-fg-secondary tabular-nums"
        data-testid="stage"
        data-count={n}
      >
        Stage {n}
        {race === "runner" ? (
          <>
            : covered {grouped(h.covered)}/{grouped(h.whole)}, left 1/{grouped(h.whole)}
          </>
        ) : (
          <>
            : Achilles at {c.run} m, tortoise {c.gap} m ahead
          </>
        )}
      </p>
      <div className="mt-8" aria-hidden="true" data-testid="track">
        <div className="relative h-10 border-b border-fg-secondary">
          <span className="absolute bottom-0 left-0 h-3 w-px bg-fg-secondary" />
          <span
            className="absolute bottom-0 h-3 w-px bg-fg-secondary"
            style={{ left: race === "runner" ? "100%" : `${(1000 / 9 / TRACK) * 100}%` }}
          />
          {marks.map((m) => (
            <span
              key={m.key}
              data-mark={m.key}
              className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${m.at}%` }}
            >
              <span className="font-mono text-small text-fg">{m.label}</span>
              <span className="h-5 w-0.5 bg-accent-500" />
            </span>
          ))}
        </div>
        <div className="mt-1 flex justify-between font-mono text-small text-fg-faint">
          <span>{race === "runner" ? "Start" : "0 m"}</span>
          <span>{race === "runner" ? "End" : `${TRACK} m`}</span>
        </div>
      </div>
      <VizStatus verdict={verdict}>
        {race === "runner" ? (
          n === 0 ? (
            <>The runner is at the start. Each stage covers half of what is left of the track.</>
          ) : (
            <>
              After {n} {n === 1 ? "stage" : "stages"} the runner has covered{" "}
              <span className="font-mono">
                {grouped(h.covered)}/{grouped(h.whole)}
              </span>{" "}
              of the track, and <span className="font-mono">1/{grouped(h.whole)}</span> is left
              {passed(h.below) ? `, ${passed(h.below)}` : ""}. Some is always left, yet the stages
              never add up to more than the whole track: their sum is 1.
            </>
          )
        ) : n === 0 ? (
          <>
            The tortoise starts {HEAD_START} m ahead, and Achilles runs ten times as fast. Each
            stage takes him to where the tortoise was.
          </>
        ) : (
          <>
            After {n} {n === 1 ? "stage" : "stages"} Achilles has run{" "}
            <span className="font-mono">{c.run} m</span> and the tortoise is{" "}
            <span className="font-mono">{c.gap} m</span> ahead. Each stage cuts the gap to a tenth,
            and the stages add up to 111.1 recurring metres, which is 111 1/9 m, where he draws
            level.
          </>
        )}
      </VizStatus>
    </Figure>
  );
}
