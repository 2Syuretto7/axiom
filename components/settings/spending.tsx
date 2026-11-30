import { liftSpendStop } from "@/app/actions/ai";
import { Button } from "@/components/ui/button";
import { StatusTag } from "@/components/ui/status-tag";
import { SPEND, type SpendState } from "@/lib/ai/budget";
import { PURPOSE_LABELS, type Purpose } from "@/lib/ai/models";
import { cn } from "@/lib/cn";

const usd = (n: number) => `USD ${n.toFixed(2)}`;

const LINES: Record<SpendState, string> = {
  ok: "Well within the monthly cap.",
  warning: "Past 80 per cent of the soft cap. Everything still works.",
  paused:
    "Past the soft cap: fresh questions and other background work pause until next month. The tutor and grading carry on.",
  stopped:
    "At the hard stop: every AI feature is off until next month, unless you lift the stop. It is there to catch a runaway bug.",
};

/** This month's AI spending, against the caps, and what it went on. */
export function Spending({
  spentUsd,
  state,
  lifted,
  configured,
  byPurpose,
}: {
  spentUsd: number;
  state: SpendState;
  lifted: boolean;
  configured: boolean;
  byPurpose: Array<{ purpose: Purpose; usd: number; calls: number }>;
}) {
  const fraction = Math.min(1, spentUsd / SPEND.softCapUsd);
  return (
    <div className="space-y-5">
      <p className="text-body text-fg">
        {usd(spentUsd)} this month, of a USD {SPEND.softCapUsd} soft cap.
      </p>
      <div
        role="meter"
        aria-label="AI spending this month"
        aria-valuemin={0}
        aria-valuemax={SPEND.softCapUsd}
        aria-valuenow={Math.round(spentUsd * 100) / 100}
        aria-valuetext={`${usd(spentUsd)} of USD ${SPEND.softCapUsd}`}
        className="h-0.5 w-full bg-line"
      >
        <div
          className={cn(
            "h-full",
            state === "ok" ? "bg-fg" : state === "stopped" ? "bg-error" : "bg-warning",
          )}
          style={{ width: `${fraction * 100}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <StatusTag status={state === "ok" ? "idle" : state === "stopped" ? "error" : "warning"}>
          {state === "ok"
            ? "Under the cap"
            : state === "warning"
              ? "Nearing the cap"
              : state === "paused"
                ? "Background paused"
                : "Stopped"}
        </StatusTag>
        <p className="text-small text-fg-secondary">{LINES[state]}</p>
      </div>
      {lifted ? (
        <p className="text-small text-fg-secondary">You lifted the hard stop for this month.</p>
      ) : null}
      {state === "stopped" ? (
        <form action={liftSpendStop}>
          <Button type="submit" variant="secondary">
            Lift the stop for this month
          </Button>
        </form>
      ) : null}
      {byPurpose.length > 0 ? (
        <ul className="divide-y divide-line border-y border-line" aria-label="Spending by job">
          {byPurpose.map((r) => (
            <li key={r.purpose} className="flex items-baseline justify-between gap-4 py-2.5">
              <span className="text-body text-fg">{PURPOSE_LABELS[r.purpose]}</span>
              <span className="font-mono text-mono text-fg-secondary">
                {r.calls} {r.calls === 1 ? "call" : "calls"} · {usd(r.usd)}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {configured ? null : (
        <p className="text-small text-fg-faint">
          The Anthropic API key is not set yet. AI features turn on once it is.
        </p>
      )}
    </div>
  );
}
