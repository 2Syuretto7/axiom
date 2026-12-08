"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { TARGETS, hits, listed, missed, range, refit } from "@/lib/viz/functions";
import { Choice, ControlRow, Stepper, VizStatus } from "./controls";
import { Figure } from "./figure";

/**
 * A function from a few inputs to a few targets, each input's output chosen
 * by hand. The targets show how many inputs reach them; the function is
 * surjective when none is left at nought, which fewer inputs than targets
 * can never manage.
 */
export function TargetHitter() {
  const [m, setM] = useState(4);
  const [n, setN] = useState(3);
  const [assigned, setAssigned] = useState<number[]>([0, 1, 0, 2]);
  const counts = hits(assigned, n);
  const left = missed(assigned, n);

  const resize = (nextM: number, nextN: number) => {
    setM(nextM);
    setN(nextN);
    setAssigned((a) => refit(a, nextM, nextN));
  };
  const send = (i: number, t: number) => setAssigned((a) => a.map((v, k) => (k === i ? t : v)));

  const status =
    left.length === 0
      ? `Every target is reached, so this function is surjective.${m > n ? ` With ${m} inputs and ${n} targets, some target must be reached more than once.` : ""}`
      : `${listed(left)} ${left.length === 1 ? "is" : "are"} not reached, so this function is not surjective.${m < n ? ` With ${m} ${m === 1 ? "input" : "inputs"} and ${n} targets, some target is always missed, however the arrows go.` : ""}`;

  return (
    <Figure
      kind="target-hitter"
      title="Hitting every target"
      description={
        <>
          A function from the inputs 1 up to m to the targets a up to the n-th letter, with m and n
          from 1 to 5. Each input has a row of buttons, one for each target, to choose its output.
          Below, each target shows how many inputs reach it. The function is surjective when every
          target is reached at least once. With fewer inputs than targets, some target is always
          missed.
        </>
      }
    >
      <ControlRow>
        <Stepper label="Inputs" value={m} min={1} max={5} onChange={(v) => resize(v, n)} />
        <Stepper label="Targets" value={n} min={1} max={5} onChange={(v) => resize(m, v)} />
      </ControlRow>
      <div className="mt-4 grid gap-2">
        {range(0, m - 1).map((i) => (
          <Choice
            key={i}
            label={`Output of ${i + 1}`}
            options={TARGETS.slice(0, n).map((t, k) => ({ value: k, label: t }))}
            value={assigned[i]}
            onChange={(t) => send(i, t)}
          />
        ))}
      </div>
      <ul
        className="mt-4 flex flex-wrap gap-2"
        aria-label="How many inputs reach each target"
        data-testid="targets"
        data-missed={left.join(",")}
      >
        {TARGETS.slice(0, n).map((t, k) => (
          <li
            key={t}
            data-target={t}
            data-hits={counts[k]}
            className={cn(
              "flex h-10 min-w-16 items-center justify-center gap-1 border px-2 font-mono text-small",
              counts[k] === 0 ? "border-focus text-fg" : "border-line text-fg-secondary",
            )}
          >
            {`${t}: ${counts[k]}`}
          </li>
        ))}
      </ul>
      <VizStatus verdict={left.length === 0 ? "onto" : "missed"}>{status}</VizStatus>
    </Figure>
  );
}
