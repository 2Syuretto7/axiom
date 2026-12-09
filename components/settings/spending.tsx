import { StatusTag } from "@/components/ui/status-tag";
import { PURPOSE_LABELS, type Purpose } from "@/lib/ai/models";

const usd = (n: number) => `USD ${n.toFixed(2)}`;

/**
 * This month's AI spending and what it went on. Axiom has no spending cap,
 * by Arnav's choice, as in Bedrock: there is no meter, and nothing ever
 * stops or pauses an AI feature. The month is a calendar month in UTC, as
 * Anthropic bills.
 */
export function Spending({
  spentUsd,
  configured,
  byPurpose,
}: {
  spentUsd: number;
  configured: boolean;
  byPurpose: Array<{ purpose: Purpose; usd: number; calls: number }>;
}) {
  return (
    <div className="space-y-5">
      <p className="text-body text-fg">{usd(spentUsd)} this month. There is no cap.</p>
      <div className="flex flex-wrap items-center gap-3">
        <StatusTag status="idle">No cap</StatusTag>
        <p className="text-small text-fg-secondary">
          Nothing stops the tutor, grading or fresh questions, however much they are used.
        </p>
      </div>
      {byPurpose.length > 0 ? (
        // No rule below: the next section's rule closes the list.
        <ul className="divide-y divide-line border-t border-line" aria-label="Spending by job">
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
