/**
 * The spending caps, in US dollars per calendar month (UTC, as Anthropic
 * bills).
 *
 *   USD 24 (80 per cent of the soft cap): a quiet notice appears.
 *   USD 30, the soft cap: background work pauses; the tutor and grading go on.
 *   USD 45, the hard stop: every AI call stops, guarding against a runaway
 *   bug. The learner can lift it for the rest of the month in Settings.
 */
import { ROUTES, type Purpose } from "./models";

export const SPEND = { softCapUsd: 30, warnFraction: 0.8, hardStopUsd: 45 } as const;

export type SpendState = "ok" | "warning" | "paused" | "stopped";

export function spendState(spentUsd: number, hardStopLifted: boolean): SpendState {
  if (spentUsd >= SPEND.hardStopUsd && !hardStopLifted) return "stopped";
  if (spentUsd >= SPEND.softCapUsd) return "paused";
  if (spentUsd >= SPEND.softCapUsd * SPEND.warnFraction) return "warning";
  return "ok";
}

export function mayCall(purpose: Purpose, state: SpendState, background?: boolean): boolean {
  if (state === "stopped") return false;
  if (state === "paused") return !(background ?? ROUTES[purpose].background);
  return true;
}

/** "2026-11": the month a moment falls in, in UTC. */
export const monthOf = (now: Date) => now.toISOString().slice(0, 7);

export const startOfMonth = (now: Date) =>
  new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
