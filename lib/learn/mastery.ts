/**
 * The model behind Practice, the second of an idea's five stages: three
 * numbers per concept. Mastery itself takes the whole ladder (./ladder).
 *
 * Fluency and reasoning are ability estimates θ, updated after every
 * graded attempt by an Elo-style rule. Fluency is measured by System One's
 * choices; reasoning by its short typed answers and by System Two's long
 * ones, proofs and written arguments:
 *
 *   p = 1 / (1 + e^-(θ - b)),   θ ← θ + K (s - p)
 *
 * where s is the score from 0 to 1, b the item's difficulty, and K shrinks
 * from 1 to 0.1 as attempts build up. A concept's ability starts where a
 * typical item would be answered correctly three times in four, the fair
 * expectation for someone who has met every prerequisite and read the lesson.
 * With these values one clean practice set (five fluency and four reasoning items)
 * meets the bar for Practice, and after a slip about six right answers in a
 * row restore it, which is what 85 per cent means. The plan's first guess, K from 0.4,
 * needed twenty or more perfect answers.
 *
 * Memory follows the FSRS forgetting curve, R(t) = (1 + 19/81 · t/S)^-0.5,
 * with S the stability in days: recall falls to 90% after S days, which is
 * when a review falls due. Stability and difficulty are updated with the
 * FSRS-5 default weights.
 */

export const MASTERY = {
  /** Predicted success on a typical item, in both modes. */
  threshold: 0.85,
  minAttempts: 6,
  minReasoningAttempts: 2,
  /** The last three attempts needed at most this hint level. */
  maxRecentHint: 1,
  /** A practised concept below this recall is shaky, and gates what builds on it. */
  memoryFloor: 0.85,
  /** A review falls due when predicted recall drops to this. */
  reviewAt: 0.9,
  hintPenalty: 0.15,
} as const;

export type Mode = "fluency" | "reasoning";

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** Predicted chance of success on an item of difficulty b. */
export const predictSuccess = (theta: number, b: number) => sigmoid(theta - b);

/** The step size: 1 at first, shrinking to 0.1 as attempts build up. */
export const stepSize = (attemptsSoFar: number) => Math.max(0.1, 1 / (1 + attemptsSoFar / 8));

/** Where ability starts before any attempt: three in four typical items right. */
export const STARTING_MARGIN = Math.log(3);

export function updateTheta(
  theta: number,
  b: number,
  score: number,
  attemptsSoFar: number,
): number {
  return theta + stepSize(attemptsSoFar) * (score - predictSuccess(theta, b));
}

/**
 * System One is timed, as Arnav set: a choice of four, or a short typed
 * answer. Each stays covered until the learner presses Start, then is timed
 * on the server from that press to the first answer. A right answer over its
 * time still solves the question, and counts half. System Two, a long
 * answer (a proof or a written argument), has no clock.
 */
export const TIMING = {
  /** Allowed for the network between the press of Start and the answer reaching Axiom. */
  graceMs: 2_000,
  /** What a first answer over time is worth, as a share of its credit. */
  overtimeCredit: 0.5,
  /** A choice (fluency) allows 15 to 45 seconds, 20 when its item names none. */
  choice: { minSeconds: 15, maxSeconds: 45, defaultSeconds: 20 },
  /**
   * A short typed answer (reasoning) allows 45 seconds to three and a half
   * minutes, as it is worked out and then typed: each item names its own.
   */
  short: { minSeconds: 45, maxSeconds: 210, defaultSeconds: 60 },
} as const;

/** The band a timed question of this mode keeps within: a choice, or a short answer. */
export const timeBand = (mode: Mode) => (mode === "fluency" ? TIMING.choice : TIMING.short);

/** The time a timed question allows, kept within its band. */
export const targetSeconds = (seconds: number | null | undefined, mode: Mode = "fluency") => {
  const band = timeBand(mode);
  return Math.min(band.maxSeconds, Math.max(band.minSeconds, seconds ?? band.defaultSeconds));
};

/** Over the time allowed, with the network's grace. */
export const isOverTime = (
  durationMs: number,
  seconds: number | null | undefined,
  mode: Mode = "fluency",
) => durationMs > targetSeconds(seconds, mode) * 1000 + TIMING.graceMs;

/**
 * The score that counts: each hint level used takes off 15 per cent, and a
 * timed answer (System One) over its time counts half.
 */
export function creditedScore({
  score,
  hintLevel,
  mode,
  timed,
  durationMs,
  targetSeconds: seconds,
}: {
  score: number;
  hintLevel: number;
  mode: Mode;
  /** Served with a clock: a choice, or a short answer with a target. */
  timed: boolean;
  durationMs?: number | null;
  targetSeconds?: number | null;
}): number {
  let s = score * (1 - MASTERY.hintPenalty * Math.max(0, Math.min(3, hintLevel)));
  if (timed && durationMs != null && isOverTime(durationMs, seconds, mode)) {
    s *= TIMING.overtimeCredit;
  }
  return Math.max(0, Math.min(1, s));
}

// ---------------------------------------------------------------------------
// Memory (FSRS-5)

const W = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925,
  1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621,
] as const;
const DECAY = -0.5;
const FACTOR = 19 / 81;
const DAY = 86_400_000;

/** 1 Again, 2 Hard, 3 Good, 4 Easy. */
export type Rating = 1 | 2 | 3 | 4;

/** A session's mean score, as an FSRS rating. */
export const ratingFor = (meanScore: number): Rating =>
  meanScore < 0.5 ? 1 : meanScore < 0.7 ? 2 : meanScore < 0.9 ? 3 : 4;

export const retrievability = (elapsedDays: number, stability: number) =>
  Math.pow(1 + (FACTOR * Math.max(0, elapsedDays)) / stability, DECAY);

const clampD = (d: number) => Math.min(10, Math.max(1, d));

export type Memory = { stability: number; difficulty: number; lastReviewedAt: Date };

export function firstMemory(rating: Rating, now: Date): Memory {
  return {
    stability: Math.max(0.1, W[rating - 1]),
    difficulty: clampD(W[4] - Math.exp(W[5] * (rating - 1)) + 1),
    lastReviewedAt: now,
  };
}

export function reviewMemory(memory: Memory, rating: Rating, now: Date): Memory {
  const t = (now.getTime() - memory.lastReviewedAt.getTime()) / DAY;
  const { stability: S, difficulty: D } = memory;
  const R = retrievability(t, S);

  // Difficulty moves towards the easy end with good ratings, with mean reversion.
  const d0Easy = W[4] - Math.exp(W[5] * 3) + 1;
  const delta = -W[6] * (rating - 3);
  const damped = D + (delta * (10 - D)) / 9;
  const difficulty = clampD(W[7] * d0Easy + (1 - W[7]) * damped);

  let stability: number;
  if (t < 1) {
    // A second session on the same day: FSRS-5's short-term formula.
    stability = S * Math.exp(W[17] * (rating - 3 + W[18]));
  } else if (rating === 1) {
    stability = Math.min(
      S,
      W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R)),
    );
  } else {
    const hard = rating === 2 ? W[15] : 1;
    const easy = rating === 4 ? W[16] : 1;
    stability =
      S *
      (1 +
        Math.exp(W[8]) *
          (11 - D) *
          Math.pow(S, -W[9]) *
          (Math.exp(W[10] * (1 - R)) - 1) *
          hard *
          easy);
  }
  return { stability: Math.max(0.1, stability), difficulty, lastReviewedAt: now };
}

/** Predicted recall now, from 0 to 1; 0 if the concept was never reviewed. */
export function memoryNow(memory: Memory | null, now: Date): number {
  if (!memory) return 0;
  return retrievability((now.getTime() - memory.lastReviewedAt.getTime()) / DAY, memory.stability);
}

/** When predicted recall falls to 90 per cent: S days after the last review. */
export const dueAt = (memory: Memory) =>
  new Date(memory.lastReviewedAt.getTime() + memory.stability * DAY);

// ---------------------------------------------------------------------------
// Practice

export type ConceptProgress = {
  fluencyTheta: number;
  reasoningTheta: number;
  fluencyAttempts: number;
  reasoningAttempts: number;
  /** Hint levels of the most recent graded attempts, newest last. */
  recentHints: number[];
  memory: Memory | null;
  /** When the concept passed Practice, or null. */
  practisedAt: Date | null;
};

export const freshProgress = (): ConceptProgress => ({
  fluencyTheta: 0,
  reasoningTheta: 0,
  fluencyAttempts: 0,
  reasoningAttempts: 0,
  recentHints: [],
  memory: null,
  practisedAt: null,
});

/** Typical item difficulty for a concept in each mode: the median of its items. */
export type TypicalDifficulty = { fluency: number; reasoning: number };

/** Today's Elo bar for Practice: 85 per cent in both systems, enough answers, light hints lately. */
export function meetsPracticeBar(p: ConceptProgress, typical: TypicalDifficulty): boolean {
  const attempts = p.fluencyAttempts + p.reasoningAttempts;
  const recent = p.recentHints.slice(-3);
  return (
    predictSuccess(p.fluencyTheta, typical.fluency) >= MASTERY.threshold &&
    predictSuccess(p.reasoningTheta, typical.reasoning) >= MASTERY.threshold &&
    attempts >= MASTERY.minAttempts &&
    p.reasoningAttempts >= MASTERY.minReasoningAttempts &&
    recent.length >= 3 &&
    recent.every((h) => h <= MASTERY.maxRecentHint)
  );
}

/** Past Practice, and still remembered well enough to build on. */
export function isSolid(p: ConceptProgress | undefined, now: Date): boolean {
  return !!p?.practisedAt && memoryNow(p.memory, now) >= MASTERY.memoryFloor;
}

/** Past Practice, but recall has slipped below the floor: a review comes first. */
export function isShaky(p: ConceptProgress | undefined, now: Date): boolean {
  return !!p?.practisedAt && memoryNow(p.memory, now) < MASTERY.memoryFloor;
}

/**
 * Applies one graded attempt. Practice, once passed, starts the concept's
 * memory; afterwards each new day's practice counts as a review.
 */
export function applyAttempt(
  p: ConceptProgress,
  attempt: { mode: Mode; difficulty: number; score: number; hintLevel: number },
  typical: TypicalDifficulty,
  now: Date,
): ConceptProgress {
  const next: ConceptProgress = {
    ...p,
    recentHints: [...p.recentHints, attempt.hintLevel].slice(-10),
  };
  if (attempt.mode === "fluency") {
    const start = p.fluencyAttempts === 0 ? typical.fluency + STARTING_MARGIN : p.fluencyTheta;
    next.fluencyTheta = updateTheta(start, attempt.difficulty, attempt.score, p.fluencyAttempts);
    next.fluencyAttempts = p.fluencyAttempts + 1;
  } else {
    const start =
      p.reasoningAttempts === 0 ? typical.reasoning + STARTING_MARGIN : p.reasoningTheta;
    next.reasoningTheta = updateTheta(
      start,
      attempt.difficulty,
      attempt.score,
      p.reasoningAttempts,
    );
    next.reasoningAttempts = p.reasoningAttempts + 1;
  }
  if (!next.practisedAt && meetsPracticeBar(next, typical)) {
    next.practisedAt = now;
    next.memory = firstMemory(3, now);
  }
  return next;
}

/**
 * Takes an attempt back, as when its question is reported as faulty: ability
 * returns to the value that this attempt's update would have carried to the
 * current one, and the attempt no longer counts. Exact when it was the latest
 * attempt in its mode, and close when others came after it.
 */
export function withdrawAttempt(
  p: ConceptProgress,
  attempt: { mode: Mode; difficulty: number; score: number },
): ConceptProgress {
  const fluency = attempt.mode === "fluency";
  const attempts = fluency ? p.fluencyAttempts : p.reasoningAttempts;
  if (attempts === 0) return p;
  const k = stepSize(attempts - 1);
  const now = fluency ? p.fluencyTheta : p.reasoningTheta;
  // Solve θ + k·(score − σ(θ − b)) = now. The left side rises steadily with θ
  // (k is at most 1), so there is one solution, and halving finds it.
  const target = now - k * attempt.score;
  let lo = now - k - 1;
  let hi = now + k + 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (mid - k * predictSuccess(mid, attempt.difficulty) < target) lo = mid;
    else hi = mid;
  }
  const before = (lo + hi) / 2;
  return fluency
    ? { ...p, fluencyTheta: before, fluencyAttempts: attempts - 1 }
    : { ...p, reasoningTheta: before, reasoningAttempts: attempts - 1 };
}

/** A review session's effect on memory: once per session, from its mean score. */
export function applyReview(p: ConceptProgress, meanScore: number, now: Date): ConceptProgress {
  if (!p.memory) return p;
  return { ...p, memory: reviewMemory(p.memory, ratingFor(meanScore), now) };
}

/**
 * Corrects an earlier attempt's effect when its score changes, as after an
 * appeal: ability moves by the step size times the change in score, at the
 * step size that attempt had. Practice is checked again; it is never taken
 * away here.
 */
export function applyCorrection(
  p: ConceptProgress,
  change: { mode: Mode; delta: number; attemptsBefore: number },
  typical: TypicalDifficulty,
  now: Date,
): ConceptProgress {
  const next: ConceptProgress = { ...p };
  const step = stepSize(change.attemptsBefore) * change.delta;
  if (change.mode === "fluency") next.fluencyTheta = p.fluencyTheta + step;
  else next.reasoningTheta = p.reasoningTheta + step;
  if (!next.practisedAt && meetsPracticeBar(next, typical)) {
    next.practisedAt = now;
    next.memory = firstMemory(3, now);
  }
  return next;
}
