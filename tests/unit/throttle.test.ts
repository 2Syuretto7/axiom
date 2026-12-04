import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  afterFailure,
  BASE_LOCK_MS,
  formatWait,
  FREE_FAILURES,
  lockDurationMs,
  lockRemainingMs,
  MAX_LOCK_MS,
  QUIET_RESET_MS,
  type ThrottleState,
} from "@/lib/auth/throttle";

const start = new Date("2026-12-01T00:00:00Z");
const at = (ms: number) => new Date(start.getTime() + ms);

/**
 * Plays a history of attempts the way the server does: an attempt while
 * locked is refused and leaves the state alone; otherwise a failure is
 * recorded.
 */
function play(gaps: number[]) {
  let state: ThrottleState | null = null;
  let now = 0;
  const steps: { refused: boolean; state: ThrottleState | null; now: number }[] = [];
  for (const gap of gaps) {
    now += gap;
    const refused = lockRemainingMs(state, at(now)) > 0;
    if (!refused) state = afterFailure(state, at(now));
    steps.push({ refused, state, now });
  }
  return steps;
}

describe("lockDurationMs", () => {
  it("is free for the first four failures, then 30 s, doubling, capped at an hour", () => {
    for (let failures = 1; failures < FREE_FAILURES; failures++) {
      expect(lockDurationMs(failures)).toBe(0);
    }
    expect(lockDurationMs(5)).toBe(BASE_LOCK_MS);
    expect(lockDurationMs(6)).toBe(2 * BASE_LOCK_MS);
    expect(lockDurationMs(7)).toBe(4 * BASE_LOCK_MS);
    expect(lockDurationMs(1000)).toBe(MAX_LOCK_MS);
  });

  it("never shrinks as failures grow, and never passes the cap", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10_000 }), (failures) => {
        const now = lockDurationMs(failures);
        const next = lockDurationMs(failures + 1);
        return next >= now && next <= MAX_LOCK_MS;
      }),
    );
  });
});

describe("afterFailure", () => {
  it("allows five quick failures before the first lock", () => {
    const steps = play([0, 1000, 1000, 1000, 1000]);
    expect(steps.every((step) => !step.refused)).toBe(true);
    expect(steps.slice(0, 4).every((step) => step.state?.lockedUntil === null)).toBe(true);
    expect(lockRemainingMs(steps[4].state, at(steps[4].now))).toBe(BASE_LOCK_MS);
  });

  it("makes each further try wait longer while an attacker keeps going", () => {
    // Try again the moment each lock ends.
    let state: ThrottleState | null = null;
    let now = 0;
    const locks: number[] = [];
    for (let i = 0; i < 12; i++) {
      now += Math.max(1, lockRemainingMs(state, at(now)));
      state = afterFailure(state, at(now));
      locks.push(lockRemainingMs(state, at(now)));
    }
    const afterFree = locks.slice(FREE_FAILURES - 1);
    for (let i = 1; i < afterFree.length; i++) {
      expect(afterFree[i]).toBeGreaterThanOrEqual(afterFree[i - 1]);
    }
    expect(afterFree.at(-1)).toBe(MAX_LOCK_MS);
  });

  it("refuses exactly the attempts made while locked, and leaves the state alone", () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 20 * 60_000 }), { maxLength: 60 }), (gaps) => {
        let previous: ThrottleState | null = null;
        for (const step of play(gaps)) {
          const lockedUntil = previous?.lockedUntil?.getTime() ?? 0;
          expect(step.refused).toBe(lockedUntil > start.getTime() + step.now);
          if (step.refused) expect(step.state).toBe(previous);
          previous = step.state;
        }
      }),
      { numRuns: 300 },
    );
  });

  it("never locks for more than an hour, and never before the fifth failure in a row", () => {
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 30 * 60_000 }), { maxLength: 80 }), (gaps) => {
        for (const { state, now } of play(gaps)) {
          const remaining = lockRemainingMs(state, at(now));
          expect(remaining).toBeLessThanOrEqual(MAX_LOCK_MS);
          if (state && state.failures < FREE_FAILURES) expect(state.lockedUntil).toBeNull();
          if (state && state.failures >= FREE_FAILURES) expect(state.lockedUntil).not.toBeNull();
        }
      }),
      { numRuns: 500 },
    );
  });

  it("starts counting again after fifteen quiet minutes", () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: 5 * 60_000 }), { minLength: 1, maxLength: 40 }),
        fc.integer({ min: 0, max: 24 * 60 * 60_000 }),
        (gaps, extra) => {
          const steps = play(gaps);
          const last = steps.at(-1)!.state!;
          const quietFrom = Math.max(
            last.lastFailureAt.getTime(),
            last.lockedUntil?.getTime() ?? 0,
          );
          const later = new Date(quietFrom + QUIET_RESET_MS + extra);
          expect(lockRemainingMs(last, later)).toBe(0);
          expect(afterFailure(last, later).failures).toBe(1);
        },
      ),
      { numRuns: 300 },
    );
  });

  it("keeps the window start of the current run", () => {
    const steps = play([0, 1000, 2000]);
    expect(steps[2].state?.windowStart).toEqual(at(0));
  });
});

describe("formatWait", () => {
  it("speaks in seconds, minutes or an hour", () => {
    expect(formatWait(1)).toBe("1 second");
    expect(formatWait(30_000)).toBe("30 seconds");
    expect(formatWait(60_000)).toBe("1 minute");
    expect(formatWait(61_000)).toBe("2 minutes");
    expect(formatWait(MAX_LOCK_MS)).toBe("1 hour");
  });
});
