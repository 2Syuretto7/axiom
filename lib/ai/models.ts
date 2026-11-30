/**
 * Which model does which job, at what effort. One place to change, so moving
 * capstone grading to a stronger model is a one-line edit.
 */
export const MODELS = {
  opus: "claude-opus-5-5",
  sonnet: "claude-sonnet-5-5",
  haiku: "claude-haiku-5-5",
} as const;

/** The jobs Axiom gives the AI. Matches ai_usage.purpose in the database. */
export const PURPOSES = [
  "grading",
  "capstone_grading",
  "tutor",
  "variants",
  "intent",
  "leak_check",
  "bridge",
] as const;
export type Purpose = (typeof PURPOSES)[number];

export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export type Route = {
  model: string;
  effort: Effort;
  /** Room for the answer, thinking included. */
  maxTokens: number;
  /** Background work pauses at the soft cap; the tutor and grading keep working. */
  background: boolean;
  /** Server-side fallback on a policy decline. Haiku has none. */
  fallback: boolean;
};

export const ROUTES: Record<Purpose, Route> = {
  grading: {
    model: MODELS.opus,
    effort: "high",
    maxTokens: 32_000,
    background: false,
    fallback: true,
  },
  capstone_grading: {
    model: MODELS.opus,
    effort: "max",
    maxTokens: 64_000,
    background: false,
    fallback: true,
  },
  tutor: {
    model: MODELS.sonnet,
    effort: "low",
    maxTokens: 4_000,
    background: false,
    fallback: true,
  },
  variants: {
    model: MODELS.sonnet,
    effort: "medium",
    maxTokens: 16_000,
    background: true,
    fallback: true,
  },
  intent: {
    model: MODELS.haiku,
    effort: "low",
    maxTokens: 1_000,
    background: false,
    fallback: false,
  },
  leak_check: {
    model: MODELS.haiku,
    effort: "low",
    maxTokens: 1_000,
    background: false,
    fallback: false,
  },
  bridge: {
    model: MODELS.haiku,
    effort: "low",
    maxTokens: 2_000,
    background: true,
    fallback: false,
  },
};

export const PURPOSE_LABELS: Record<Purpose, string> = {
  grading: "Grading",
  capstone_grading: "Capstone grading",
  tutor: "Tutor",
  variants: "Fresh questions",
  intent: "Understanding questions",
  leak_check: "Answer-leak checks",
  bridge: "Bridges",
};
