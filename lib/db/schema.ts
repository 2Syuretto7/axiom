/**
 * Axiom's database schema.
 *
 * Content (concepts, lessons, items, rubrics) lives in the repository and is
 * versioned there; the database holds only what happens to the learner:
 * sessions, progress, attempts, tutor conversations and AI spending. Content
 * is referenced by its stable text id, such as "f1.counting".
 */
import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  real,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const at = (name: string) => timestamp(name, { withTimezone: true });

/** The learner. Axiom has one, but nothing here assumes it. */
export const learner = pgTable("learner", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Argon2id hash in PHC string format. The passphrase itself is never stored. */
  passphraseHash: text("passphrase_hash").notNull(),
  /**
   * How the passphrase is compared (lib/auth/passphrase-rules.ts): "words"
   * in any case and with any separators, or "exact". Every passphrase Axiom
   * made before there was a choice is "words".
   */
  passphraseForm: text("passphrase_form", { enum: ["words", "exact"] })
    .notNull()
    .default("words"),
  passphraseSetAt: at("passphrase_set_at").notNull().defaultNow(),
  settings: jsonb("settings").$type<LearnerSettings>().notNull().default({}),
  createdAt: createdAt(),
});

export type LearnerSettings = {
  theme?: "dark" | "light";
  /** IANA time zone, from the browser: the dates Axiom shows are in it. */
  timeZone?: string;
};

/** Signed-in devices. Only a SHA-256 hash of each session token is stored. */
export const session = pgTable(
  "session",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    deviceLabel: text("device_label"),
    createdAt: createdAt(),
    lastSeenAt: at("last_seen_at").notNull().defaultNow(),
    expiresAt: at("expires_at").notNull(),
    revokedAt: at("revoked_at"),
  },
  (t) => [
    uniqueIndex("session_token_hash_idx").on(t.tokenHash),
    index("session_learner_idx").on(t.learnerId),
  ],
);

/**
 * Sign-in, setup and passphrase-change attempts: a record of each, and the
 * count of failures from everywhere together, Axiom's backstop beside the
 * per-network throttle. IPs are stored hashed.
 */
export const authAttempt = pgTable(
  "auth_attempt",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    kind: text("kind", { enum: ["sign_in", "setup", "reset", "change"] }).notNull(),
    ipHash: text("ip_hash").notNull(),
    succeeded: boolean("succeeded").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("auth_attempt_ip_time_idx").on(t.ipHash, t.createdAt)],
);

/**
 * The growing sign-in throttle, as Bedrock's: one row per network (a keyed
 * hash of its IPv4 address or IPv6 /64), the failures in its current run,
 * and how long it is locked out (lib/auth/throttle.ts).
 */
export const authThrottle = pgTable("auth_throttle", {
  networkHash: text("network_hash").primaryKey(),
  failures: integer("failures").notNull(),
  windowStart: at("window_start").notNull(),
  lastFailureAt: at("last_failure_at").notNull(),
  lockedUntil: at("locked_until"),
});

/**
 * What the learner knows about one concept: an Elo-style ability for fast
 * recall (fluency) and for deliberate reasoning, plus FSRS memory state.
 */
export const conceptState = pgTable(
  "concept_state",
  {
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    conceptId: text("concept_id").notNull(),
    fluencyTheta: real("fluency_theta").notNull().default(0),
    reasoningTheta: real("reasoning_theta").notNull().default(0),
    fluencyAttempts: integer("fluency_attempts").notNull().default(0),
    reasoningAttempts: integer("reasoning_attempts").notNull().default(0),
    /** FSRS stability in days: the interval at which recall falls to 90%. */
    stability: real("stability"),
    /** FSRS difficulty, 1 to 10. */
    difficulty: real("difficulty"),
    lastReviewedAt: at("last_reviewed_at"),
    dueAt: at("due_at"),
    /**
     * When the concept passed Practice, the second of its five stages: the
     * mastery model's bar, or every question on it in its lesson right first
     * time. Learn builds on this; mastery itself is worked out from the
     * ladder (lib/learn/ladder.ts), never stored.
     */
    practisedAt: at("practised_at"),
    /**
     * The same moment under its old name, written with practised_at so that a
     * rollback to the code before the ladder still reads it. Nothing reads it now.
     */
    masteredAt: at("mastered_at"),
    /** Hint levels of the latest graded attempts, newest last: mastery needs the last three to be light. */
    recentHints: smallint("recent_hints")
      .array()
      .notNull()
      .default(sql`'{}'::smallint[]`),
    updatedAt: at("updated_at").notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.learnerId, t.conceptId] }),
    index("concept_state_due_idx").on(t.learnerId, t.dueAt),
    check(
      "concept_state_difficulty_range",
      sql`${t.difficulty} is null or (${t.difficulty} between 1 and 10)`,
    ),
  ],
);

/** Progress through each lesson, pinned to the content version read. */
export const lessonProgress = pgTable(
  "lesson_progress",
  {
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    contentVersion: text("content_version").notNull(),
    status: text("status", { enum: ["started", "completed"] }).notNull(),
    lastSection: text("last_section"),
    startedAt: at("started_at").notNull().defaultNow(),
    completedAt: at("completed_at"),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.lessonId] })],
);

/**
 * A practice set: the questions served together after a lesson, or as a
 * review. Learn resumes an open set before anything else.
 */
export const practiceSet = pgTable(
  "practice_set",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    context: text("context", { enum: ["lesson", "review"] }).notNull(),
    /** What the set is for: after a lesson, a recall warm-up, more practice, or going deeper. */
    purpose: text("purpose", { enum: ["lesson", "recall", "mastery", "deepen"] }),
    lessonId: text("lesson_id"),
    conceptIds: text("concept_ids").array().notNull(),
    createdAt: createdAt(),
    completedAt: at("completed_at"),
  },
  (t) => [index("practice_set_learner_idx").on(t.learnerId, t.createdAt)],
);

/**
 * One concrete practice question as served: a template filled with fresh
 * parameters, or an AI-written variant. Keeps the answer key server-side.
 */
export const itemInstance = pgTable(
  "item_instance",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    templateId: text("template_id").notNull(),
    conceptIds: text("concept_ids").array().notNull(),
    mode: text("mode", { enum: ["fluency", "reasoning"] }).notNull(),
    kind: text("kind").notNull(),
    source: text("source", { enum: ["template", "ai_variant"] }).notNull(),
    generatorVersion: text("generator_version").notNull(),
    /** For a variant made in code: the seed that makes it again. */
    variantSeed: integer("variant_seed"),
    /** For an AI-written variant: the variant it came from. */
    variantId: uuid("variant_id").references(() => variant.id, { onDelete: "set null" }),
    /** The question's identity, however typeset, so none is served twice. */
    fingerprint: text("fingerprint"),
    /** The question as shown, with its parameters. */
    prompt: jsonb("prompt").notNull(),
    /** Answer key, rubric reference and grading data. Never sent to the browser. */
    key: jsonb("key").notNull(),
    context: text("context", { enum: ["lesson", "review", "milestone", "capstone"] }).notNull(),
    lessonId: text("lesson_id"),
    practiceSetId: uuid("practice_set_id").references(() => practiceSet.id, {
      onDelete: "cascade",
    }),
    /** Position within its practice set, from 0. */
    position: smallint("position"),
    /**
     * "recall" for the spaced recall questions on earlier ideas that open a
     * set, which must be answered but need not be right; "own" for the set's
     * own questions.
     */
    role: text("role", { enum: ["own", "recall"] })
      .notNull()
      .default("own"),
    /**
     * Set on a fresh question served in place of one whose worked solution
     * was shown, in a lesson's own set: that one. It moves no estimate.
     */
    replaces: uuid("replaces").references((): AnyPgColumn => itemInstance.id, {
      onDelete: "set null",
    }),
    /**
     * For a recall question: whether the idea's spaced review was due when it
     * was first answered (its memory at 90 per cent or less). A due miss on an
     * idea past Recall sends it back to the start of Recall.
     */
    reviewDue: boolean("review_due"),
    /** Hints shown so far. Each one used before the first answer takes 15 per cent off its credit. */
    hintsShown: smallint("hints_shown").notNull().default(0),
    /** The highest hint level the tutor has given on this item. It costs credit as hints do. */
    tutorHintLevel: smallint("tutor_hint_level").notNull().default(0),
    createdAt: createdAt(),
    servedAt: at("served_at"),
    /**
     * A quick (System One) question stays covered until Start is pressed:
     * this is that press, and its first answer is timed from it, on the server.
     */
    startedAt: at("started_at"),
    solvedAt: at("solved_at"),
    /** When the worked solution was shown without the item being solved. */
    revealedAt: at("revealed_at"),
    /** Reported as a problem: set aside, and its answers no longer count. */
    voidedAt: at("voided_at"),
  },
  (t) => [
    index("item_instance_learner_idx").on(t.learnerId, t.createdAt),
    index("item_instance_set_idx").on(t.practiceSetId, t.position),
    index("item_instance_fingerprint_idx").on(t.learnerId, t.fingerprint),
  ],
);

/**
 * A fresh question written by the AI from an item template, for templates
 * with no generator in code. Each is checked by an independent second pass
 * before it can be served, and served at most once.
 */
export const variant = pgTable(
  "variant",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    templateId: text("template_id").notNull(),
    concept: text("concept").notNull(),
    prompt: text("prompt").notNull(),
    /** The answer spec, as in an item template. */
    answer: jsonb("answer").notNull(),
    hints: jsonb("hints").$type<string[]>().notNull(),
    solution: text("solution").notNull(),
    fingerprint: text("fingerprint").notNull(),
    status: text("status", {
      enum: ["unverified", "ready", "served", "rejected", "retired"],
    }).notNull(),
    /** Why it was rejected or retired. */
    reason: text("reason"),
    model: text("model").notNull(),
    batchId: text("batch_id"),
    verifyBatchId: text("verify_batch_id"),
    createdAt: createdAt(),
    verifiedAt: at("verified_at"),
    servedAt: at("served_at"),
  },
  (t) => [
    index("variant_template_status_idx").on(t.templateId, t.status),
    uniqueIndex("variant_fingerprint_idx").on(t.fingerprint),
  ],
);

/** A Message Batches job sent by the nightly variant run: writing variants, or checking them. */
export const variantBatch = pgTable("variant_batch", {
  /** The batch id from the API. */
  id: text("id").primaryKey(),
  phase: text("phase", { enum: ["generate", "verify"] }).notNull(),
  status: text("status", { enum: ["in_progress", "collected", "failed"] }).notNull(),
  requests: integer("requests").notNull(),
  /** The templates asked for, so the next run does not ask again while this one is out. */
  templateIds: text("template_ids").array().notNull(),
  createdAt: createdAt(),
  collectedAt: at("collected_at"),
});

/** "Report a problem" on a question: kept so a faulty generator or variant can be fixed. */
export const problemReport = pgTable("problem_report", {
  id: uuid("id").primaryKey().defaultRandom(),
  learnerId: uuid("learner_id")
    .notNull()
    .references(() => learner.id, { onDelete: "cascade" }),
  itemInstanceId: uuid("item_instance_id").references(() => itemInstance.id, {
    onDelete: "set null",
  }),
  templateId: text("template_id").notNull(),
  source: text("source", { enum: ["template", "ai_variant"] }).notNull(),
  generatorVersion: text("generator_version").notNull(),
  variantSeed: integer("variant_seed"),
  variantId: uuid("variant_id"),
  note: text("note"),
  createdAt: createdAt(),
});

/** Every answer submitted, with how it was graded and how much help it had. */
export const attempt = pgTable(
  "attempt",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    itemInstanceId: uuid("item_instance_id")
      .notNull()
      .references(() => itemInstance.id, { onDelete: "cascade" }),
    answer: jsonb("answer").notNull(),
    /** 0 to 1, after the hint penalty. */
    score: real("score").notNull(),
    outcome: text("outcome", { enum: ["correct", "partial", "incorrect"] }).notNull(),
    hintLevel: smallint("hint_level").notNull().default(0),
    grader: text("grader", { enum: ["exact", "rubric"] }).notNull(),
    graderModel: text("grader_model"),
    /** Where the reasoning failed, criterion by criterion. */
    feedback: jsonb("feedback"),
    durationMs: integer("duration_ms"),
    submittedAt: at("submitted_at").notNull().defaultNow(),
  },
  (t) => [
    index("attempt_learner_time_idx").on(t.learnerId, t.submittedAt),
    index("attempt_item_idx").on(t.itemInstanceId),
    check("attempt_score_range", sql`${t.score} between 0 and 1`),
    check("attempt_hint_range", sql`${t.hintLevel} between 0 and 3`),
  ],
);

/** The tutor conversation, tied to the lesson and question it was about. */
export const tutorMessage = pgTable(
  "tutor_message",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id"),
    itemInstanceId: uuid("item_instance_id").references(() => itemInstance.id, {
      onDelete: "set null",
    }),
    /** For hints on a capstone: the capstone and part, as "capstone-id/part-id". */
    capstonePart: text("capstone_part"),
    role: text("role", { enum: ["learner", "tutor"] }).notNull(),
    /** A reply in the conversation, or a worked example the learner asked to see. */
    kind: text("kind", { enum: ["message", "worked_example"] })
      .notNull()
      .default("message"),
    intent: text("intent", {
      enum: ["current_question", "lesson_theory", "future_concept", "other"],
    }),
    hintLevel: smallint("hint_level"),
    content: text("content").notNull(),
    /** Result of the answer-leak guard on tutor messages. */
    leakCheck: text("leak_check", { enum: ["passed", "rewritten", "blocked"] }),
    createdAt: createdAt(),
  },
  (t) => [
    index("tutor_message_learner_time_idx").on(t.learnerId, t.createdAt),
    index("tutor_message_item_idx").on(t.itemInstanceId),
    index("tutor_message_capstone_idx").on(t.learnerId, t.capstonePart),
  ],
);

/** Mini-capstone and capstone work, kept as numbered drafts. */
export const capstoneSubmission = pgTable(
  "capstone_submission",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    capstoneId: text("capstone_id").notNull(),
    draft: integer("draft").notNull(),
    body: text("body").notNull(),
    status: text("status", { enum: ["draft", "submitted", "graded"] }).notNull(),
    score: real("score"),
    feedback: jsonb("feedback"),
    createdAt: createdAt(),
    submittedAt: at("submitted_at"),
    gradedAt: at("graded_at"),
  },
  (t) => [uniqueIndex("capstone_draft_idx").on(t.learnerId, t.capstoneId, t.draft)],
);

/** Every Anthropic API call, so spending can be shown and capped. */
export const aiUsage = pgTable(
  "ai_usage",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    learnerId: uuid("learner_id").references(() => learner.id, { onDelete: "set null" }),
    purpose: text("purpose", {
      enum: ["grading", "capstone_grading", "tutor", "variants", "intent", "leak_check", "bridge"],
    }).notNull(),
    model: text("model").notNull(),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    cacheReadTokens: integer("cache_read_tokens").notNull().default(0),
    cacheWriteTokens: integer("cache_write_tokens").notNull().default(0),
    batch: boolean("batch").notNull().default(false),
    costUsd: numeric("cost_usd", { precision: 12, scale: 6 }).notNull(),
    requestId: text("request_id"),
    createdAt: createdAt(),
  },
  (t) => [index("ai_usage_time_idx").on(t.createdAt)],
);

/** Why the Learn button chose what it chose, for the "why this next" line and audits. */
export const learnDecision = pgTable(
  "learn_decision",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learner.id, { onDelete: "cascade" }),
    action: text("action", { enum: ["resume", "review", "milestone", "lesson", "rest"] }).notNull(),
    lessonId: text("lesson_id"),
    previousLessonId: text("previous_lesson_id"),
    reason: text("reason").notNull(),
    /** Candidate scores, so a decision can be explained and replayed. */
    scores: jsonb("scores"),
    decidedAt: at("decided_at").notNull().defaultNow(),
  },
  (t) => [index("learn_decision_learner_time_idx").on(t.learnerId, t.decidedAt)],
);
