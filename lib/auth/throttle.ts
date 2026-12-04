/**
 * Sign-in throttling, per network, as Bedrock's (engine/auth/throttle.ts).
 *
 * Five failed attempts are free. From the fifth on, each failure locks the
 * network out for longer: 30 seconds, then 1, 2, 4 minutes and so on, up to
 * an hour. Attempts while locked are refused without being checked or
 * counted. Fifteen quiet minutes after the last failure or lock, the count
 * starts again. A successful sign-in clears it at once.
 *
 * Pure functions over a small state record, so the rules can be tested on
 * thousands of random histories.
 */

export const FREE_FAILURES = 5;
export const BASE_LOCK_MS = 30_000;
export const MAX_LOCK_MS = 60 * 60_000;
export const QUIET_RESET_MS = 15 * 60_000;

export type ThrottleState = {
  failures: number;
  windowStart: Date;
  lastFailureAt: Date;
  lockedUntil: Date | null;
};

/** How long the network is locked out after its nth failure in a row. */
export function lockDurationMs(failures: number): number {
  if (failures < FREE_FAILURES) return 0;
  const doublings = failures - FREE_FAILURES;
  // Past this point the cap applies anyway; avoid overflowing 2^n.
  if (doublings >= 20) return MAX_LOCK_MS;
  return Math.min(BASE_LOCK_MS * 2 ** doublings, MAX_LOCK_MS);
}

/** Milliseconds left on the lock, or 0 when the network may try. */
export function lockRemainingMs(state: ThrottleState | null, now: Date): number {
  if (!state?.lockedUntil) return 0;
  return Math.max(0, state.lockedUntil.getTime() - now.getTime());
}

function isQuiet(state: ThrottleState, now: Date): boolean {
  const lastEvent = Math.max(state.lastFailureAt.getTime(), state.lockedUntil?.getTime() ?? 0);
  return now.getTime() - lastEvent >= QUIET_RESET_MS;
}

/** The state after a failed attempt made while not locked. */
export function afterFailure(state: ThrottleState | null, now: Date): ThrottleState {
  if (!state || isQuiet(state, now)) {
    return { failures: 1, windowStart: now, lastFailureAt: now, lockedUntil: null };
  }
  const failures = state.failures + 1;
  const lock = lockDurationMs(failures);
  return {
    failures,
    windowStart: state.windowStart,
    lastFailureAt: now,
    lockedUntil: lock > 0 ? new Date(now.getTime() + lock) : null,
  };
}

/** "45 seconds", "2 minutes", "1 hour": for the message shown when locked. */
export function formatWait(ms: number): string {
  const seconds = Math.max(1, Math.ceil(ms / 1000));
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  return "1 hour";
}
