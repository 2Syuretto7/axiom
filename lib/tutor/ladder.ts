/**
 * The hint ladder. Before a question is solved, everything the tutor says
 * about it is a hint at one of these levels, and the server, not the model,
 * decides which level a reply may reach.
 */
export const HINT_LEVELS = [
  {
    level: 0,
    name: "Hold back",
    rule: "Say that the learner can get there alone, and point them back to their own working or the question's wording. Add nothing new.",
  },
  {
    level: 1,
    name: "Orient",
    rule: "Name the definition, result or lesson section that matters. Do not say how to use it here.",
  },
  {
    level: 2,
    name: "Strategy",
    rule: "Name a general approach in a few words, such as pairing things off, contradiction or splitting into cases. Do not apply it to this question's own numbers, objects or lines, and do not say what it shows.",
  },
  {
    level: 3,
    name: "Shape of the next step",
    rule: "Ask what the next step needs to show, in general terms. Do not carry it out, apply it to this question's own numbers, objects or lines, or echo the worked solution, and never give the result.",
  },
] as const;

export type HintLevel = 0 | 1 | 2 | 3;

export const MAX_LEVEL: HintLevel = 3;

/**
 * On a capstone the tutor goes no further than a strategy: the work, and
 * the shape of each step, must be the learner's own.
 */
export const CAPSTONE_MAX_LEVEL: HintLevel = 2;

/** Attempts after which the learner is no longer expected to manage alone. */
export const ALONE_BEFORE_ATTEMPTS = 3;

/** Attempts after which a worked example of a sibling question is offered. */
export const WORKED_EXAMPLE_AFTER = 3;

export type LadderState = {
  /** The highest level reached so far on this question, by authored hints or the tutor. */
  level: number;
  /** Times the learner has asked the tutor about this question before. */
  asked: number;
  attempts: number;
  /** Scores of the attempts so far, oldest first, before any hint penalty. */
  scores: number[];
  /** Every prerequisite of the question's concept is mastered and remembered. */
  prerequisitesSolid: boolean;
};

/**
 * The learner can probably get there alone: their prerequisites are solid,
 * they have made fewer than three attempts, and their attempts so far show
 * progress (or there are none yet).
 */
export function canSolveAlone(s: LadderState): boolean {
  const progress =
    s.scores.length === 0 ||
    s.scores.at(-1)! > 0 ||
    (s.scores.length >= 2 && s.scores.at(-1)! > s.scores.at(-2)!);
  return s.prerequisitesSolid && s.attempts < ALONE_BEFORE_ATTEMPTS && progress;
}

/**
 * The level the next reply about the question may reach. The first ask is
 * held back when the learner can manage alone; after that the tutor nudges
 * one level at a time, up to the shape of the next step.
 */
export function allowedLevel(s: LadderState): HintLevel {
  if (s.asked === 0 && s.level === 0 && canSolveAlone(s)) return 0;
  return Math.min(MAX_LEVEL, Math.max(1, s.level + 1)) as HintLevel;
}
