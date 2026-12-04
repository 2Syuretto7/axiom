import { Check } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import type { Stage } from "@/lib/learn/ladder";
import { dayWords, STAGE_NAME, stageWords } from "@/lib/learn/stage-words";

/**
 * An idea's five stages, each with the day it passed, or what it still needs
 * and when its next recall window opens. Passed stages carry a tick and the
 * word, never colour alone.
 */
export function StageList({
  stages,
  masteredAt,
  lostAt,
  timeZone,
  now,
}: {
  stages: Stage[];
  masteredAt: Date | null;
  lostAt: Date | null;
  timeZone: string;
  now: Date;
}) {
  if (stages.length === 0) return null;
  return (
    <section aria-labelledby="stages" className="mt-12" data-testid="stages">
      <h2 id="stages" className="font-mono text-mono-section uppercase text-fg-faint">
        Mastery
      </h2>
      <p className="mt-3 max-w-measure text-body text-fg-secondary">
        {masteredAt
          ? `Mastered on ${dayWords(masteredAt, timeZone, now)}: past its first four stages.`
          : "An idea is mastered once it is past its first four stages. That takes ten days at the earliest."}
        {lostAt
          ? ` A recall missed on ${dayWords(lostAt, timeZone, now)}, while its review was due, took Recall back to the start.`
          : null}
      </p>
      <ol className="mt-4 border-t border-line">
        {stages.map((stage, i) => {
          const words = stageWords(stage, { now, timeZone });
          const passed = stage.state === "passed";
          return (
            <li
              key={stage.id}
              data-stage={stage.id}
              className="grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-b border-line py-3 sm:grid-cols-[1.5rem_10rem_minmax(0,1fr)]"
            >
              <span
                aria-hidden="true"
                className="font-mono text-mono-label tabular-nums text-fg-faint"
              >
                {i + 1}
              </span>
              <span className="text-body text-fg">{STAGE_NAME[stage.id]}</span>
              <span className="col-start-2 sm:col-start-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-mono text-mono-label uppercase",
                    passed ? "text-success" : "text-fg-faint",
                  )}
                >
                  {passed ? <Check className="size-3.5 shrink-0" /> : null}
                  {words.state}
                </span>
                <span className="mt-1 block text-small text-fg-secondary">{words.detail}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
