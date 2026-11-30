"use client";

import { useState } from "react";
import { canDeal, deal, dealAll, left, start, type Sharing } from "@/lib/viz/sharing";
import { Control, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * Division with remainder as sharing: deal the things out one round at a
 * time, one to each group, until there are too few left to go round.
 */
export function SharingTool({ things = 17, groups = 5 }: { things?: number; groups?: number }) {
  const [s, setS] = useState<Sharing>(() => start(things, groups));
  const rest = left(s);
  const finished = !canDeal(s);

  return (
    <Figure
      kind="sharing-tool"
      title="Sharing tool"
      description={
        <>
          A pile of things and some groups. Each round deals one thing to every group, and a round
          can only be dealt while there are enough left to go round. When no more rounds can be
          dealt, each group&apos;s share is the quotient and the pile that is left is the remainder,
          which is smaller than the number of groups.
        </>
      }
    >
      <ControlRow>
        <Stepper
          label="Things"
          value={s.things}
          min={0}
          max={40}
          onChange={(v) => setS(start(v, s.groups))}
        />
        <Stepper
          label="Groups"
          value={s.groups}
          min={1}
          max={6}
          onChange={(v) => setS(start(s.things, v))}
        />
      </ControlRow>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3" data-testid="groups">
        {Array.from({ length: s.groups }, (_, g) => (
          <div key={g} className="min-h-20 border border-line p-2" data-share={s.rounds}>
            <p className="font-mono text-mono-label uppercase text-fg-faint">Group {g + 1}</p>
            <div aria-hidden="true" className="mt-1.5 flex flex-wrap gap-1">
              {Array.from({ length: s.rounds }, (_, k) => (
                <span key={k} className="size-3 bg-fg-secondary" />
              ))}
            </div>
          </div>
        ))}
        <div className="min-h-20 border border-dashed border-warning p-2" data-left={rest}>
          <p className="font-mono text-mono-label uppercase text-warning">Left over</p>
          <div aria-hidden="true" className="mt-1.5 flex flex-wrap gap-1">
            {Array.from({ length: rest }, (_, k) => (
              <span key={k} className="size-3 border border-warning" />
            ))}
          </div>
        </div>
      </div>

      <VizStatus verdict={finished ? "shared" : "dealing"}>
        {finished ? (
          <>
            {s.things} shared among {s.groups}: each group gets {s.rounds}, and {rest}{" "}
            {rest === 1 ? "is" : "are"} left over. So{" "}
            <span className="whitespace-nowrap font-mono">
              {s.things} = {s.groups} × {s.rounds} + {rest}
            </span>
            , and {rest} is less than {s.groups}.
          </>
        ) : (
          <>
            {s.rounds === 0
              ? "Nothing dealt yet"
              : `${s.rounds} ${s.rounds === 1 ? "round" : "rounds"} dealt`}
            , and {rest} left: enough for another round.
          </>
        )}
      </VizStatus>
      <ControlRow>
        <Control disabled={finished} onClick={() => setS(deal(s))}>
          Deal a round
        </Control>
        <Control disabled={finished} onClick={() => setS(dealAll(s))}>
          Deal them all
        </Control>
        <Control disabled={s.rounds === 0} onClick={() => setS(start(s.things, s.groups))}>
          Start again
        </Control>
      </ControlRow>
    </Figure>
  );
}
