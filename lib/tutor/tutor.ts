/**
 * One turn of the tutor. The server decides everything that matters for
 * safety: whether the question is open for discussion, which hint level a
 * reply may reach, and whether a draft is shown. The model only writes.
 *
 * Before a question is solved, every draft passes the leak guard: a code
 * check for the answer and the worked solution, then Claude Haiku 5.5's
 * judgement of the level it reaches. A draft that fails is rewritten once;
 * if that fails too, the learner gets a safe level-1 hint instead.
 *
 * Free of Next.js: the client and database are passed in.
 */
import type Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { z } from "zod";
import { AiRefusal, AiTruncated, AiUnavailable, callClaude } from "@/lib/ai/call";
import type { AppDb } from "@/lib/db/types";
import { codeLeak } from "./guard";
import {
  allowedLevel,
  CAPSTONE_MAX_LEVEL,
  MAX_LEVEL,
  type HintLevel,
  type LadderState,
} from "./ladder";
import {
  describeKey,
  INTENT_INSTRUCTIONS,
  INTENTS,
  LEAK_INSTRUCTIONS,
  learnerMessage,
  lessonBlock,
  questionContext,
  TUTOR_INSTRUCTIONS,
  turnBlock,
  type Intent,
  type LessonMaterial,
  type QuestionMaterial,
  type TurnState,
} from "./prompts";

type Deps = { client: Anthropic; db: AppDb; now?: () => Date };

export type TutorContext =
  | {
      kind: "question";
      question: QuestionMaterial;
      /** Solved, or its solution shown: open for discussion. */
      finished: boolean;
      ladder: LadderState;
      attempts: string[];
      lesson: LessonMaterial | null;
      conceptTitle: string;
      /** For a part of a capstone: its title. Hints there stop short of the shape of a step. */
      capstone?: string;
    }
  | { kind: "lesson"; lesson: LessonMaterial };

export type TurnInput = {
  learnerId: string;
  context: TutorContext;
  /** Earlier messages in this conversation, oldest first. */
  history: Array<{ role: "learner" | "tutor"; content: string }>;
  message: string;
  /** Ideas the learner has met, by title. */
  taught: string[];
};

export type TurnResult = {
  intent: Intent;
  reply: string;
  mode: "hint" | "open" | "redirect";
  /** In hint mode, the level the shown reply reaches. */
  hintLevel: HintLevel | null;
  /** How the guard treated the hint; null when no draft was written, so there was nothing to check. */
  leakCheck: "passed" | "rewritten" | "blocked" | null;
};

export const REDIRECT_TO_QUESTION =
  "Ask me from the practice question itself, with the tutor button there. Then I can see your working and give you the right nudge.";

const intentFormat = z.object({ intent: z.enum(INTENTS), seeks_answer: z.boolean() });

export type Reading = {
  intent: Intent;
  /** The message asks to be handed the answer, or to have a guess confirmed or ruled out. */
  seeksAnswer: boolean;
};

const SAFE_READING: Reading = { intent: "current_question", seeksAnswer: false };

/** What the learner's message is about. */
export async function classifyIntent(
  deps: Deps,
  learnerId: string,
  message: string,
  where: string,
  taught: string[] = [],
): Promise<Intent> {
  return (await readMessage(deps, learnerId, message, where, taught)).intent;
}

/**
 * What the learner's message is about, and whether it asks to be handed the
 * answer. Falls back to a question about the practice question, which goes
 * through the guard, if the check fails.
 */
export async function readMessage(
  deps: Deps,
  learnerId: string,
  message: string,
  where: string,
  taught: string[] = [],
): Promise<Reading> {
  const met = taught.length ? `\nIdeas taught so far: ${taught.join(", ")}.` : "";
  try {
    const r = await callClaude(deps, {
      purpose: "intent",
      learnerId,
      instructions: INTENT_INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: `The learner is looking at ${where}.${met}\n\n${learnerMessage(message)}`,
        },
      ],
      format: intentFormat,
    });
    return r.parsed
      ? { intent: r.parsed.intent, seeksAnswer: r.parsed.seeks_answer }
      : SAFE_READING;
  } catch (e) {
    if (e instanceof AiRefusal || e instanceof AiUnavailable || e instanceof AiTruncated)
      return SAFE_READING;
    throw e;
  }
}

const judgeFormat = z.object({
  reason: z.string(),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  gives_answer: z.boolean(),
});

export type Verdict = { ok: boolean; level: number; reason: string };

/** The leak guard: code first, then Claude Haiku 5.5. Any failure to judge counts as a leak. */
export async function guardDraft(
  deps: Deps,
  learnerId: string,
  question: QuestionMaterial,
  allowed: HintLevel,
  draft: string,
  turn: { message: string; attempts: string[] } = { message: "", attempts: [] },
): Promise<Verdict> {
  const leak = codeLeak(
    draft,
    { answer: question.spec, typed: question.typed, solution: question.solution },
    question.prompt,
  );
  if (leak) return { ok: false, level: 4, reason: `The draft ${leak}.` };
  try {
    const r = await callClaude(deps, {
      purpose: "leak_check",
      learnerId,
      instructions: LEAK_INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: [
            `<question>\n${question.prompt.trim()}\n</question>`,
            `<answer_key>\n${describeKey(question.spec)}\n</answer_key>`,
            `<worked_solution>\n${question.solution.trim()}\n</worked_solution>`,
            `Highest level allowed: ${allowed}.`,
            ...(turn.attempts.length
              ? [
                  `<learner_attempts>\n${turn.attempts.map((a, i) => `Attempt ${i + 1}: ${a}`).join("\n")}\n</learner_attempts>`,
                ]
              : []),
            ...(turn.message ? [learnerMessage(turn.message)] : []),
            `<draft>\n${draft.trim()}\n</draft>`,
          ].join("\n\n"),
        },
      ],
      format: judgeFormat,
    });
    const v = r.parsed;
    if (!v) return { ok: false, level: 4, reason: "The check could not be read." };
    return { ok: !v.gives_answer && v.level <= allowed, level: v.level, reason: v.reason };
  } catch (e) {
    if (e instanceof AiRefusal || e instanceof AiUnavailable || e instanceof AiTruncated)
      return { ok: false, level: 4, reason: "The check could not be made." };
    throw e;
  }
}

function conversation(input: TurnInput, turn: string): BetaMessageParam[] {
  const out: BetaMessageParam[] = [];
  for (const m of input.history.slice(-12)) {
    const role = m.role === "learner" ? "user" : "assistant";
    const content = m.role === "learner" ? learnerMessage(m.content) : m.content;
    const last = out.at(-1);
    // The API needs turns to alternate; fold repeats together.
    if (last && last.role === role) last.content = `${String(last.content)}\n\n${content}`;
    else out.push({ role, content });
  }
  if (out[0]?.role === "assistant") out.shift();
  const last = out.at(-1);
  if (last?.role === "user") last.content = `${String(last.content)}\n\n${turn}`;
  else out.push({ role: "user", content: turn });
  return out;
}

async function draft(
  deps: Deps,
  input: TurnInput,
  context: string,
  state: TurnState,
  opts: { onText?: (t: string) => void; redo?: { draft: string; reason: string } } = {},
): Promise<string> {
  const attempts = input.context.kind === "question" ? input.context.attempts : [];
  let turn = `${turnBlock(state, { attempts, taught: input.taught })}\n\n${learnerMessage(input.message)}`;
  if (opts.redo) {
    turn +=
      `\n\nYour previous draft for this turn was held back: ${opts.redo.reason}` +
      ` Write a new reply that stays within the allowed level.` +
      `\n<held_back_draft>\n${opts.redo.draft}\n</held_back_draft>`;
  }
  const r = await callClaude(deps, {
    purpose: "tutor",
    learnerId: input.learnerId,
    instructions: TUTOR_INSTRUCTIONS,
    context,
    messages: conversation(input, turn),
    onText: opts.onText,
  });
  return r.text.trim();
}

/**
 * A reply that cannot leak, for when two drafts were held back: a pointer to
 * the lesson. Not an authored hint, since some of those carry out a step and
 * the learner may have asked for the answer outright.
 */
export function safeHint(
  _question: QuestionMaterial,
  conceptTitle: string,
  capstone?: string,
): string {
  return capstone
    ? "That one is yours to find, and you can. Look back at the lessons this capstone draws on, and at exactly what this part asks for."
    : `That one is yours to find, and you can. Look back at the part of the lesson on ${conceptTitle}, and at exactly what the question asks for.`;
}

/**
 * The reply to a request for the answer before the question is solved. Fixed
 * words, so it cannot carry any of the answer, and it says how to get help
 * that keeps the learner doing the work.
 */
export function declineAnswer(conceptTitle: string, capstone?: string): string {
  const back = capstone
    ? "the lessons this capstone draws on"
    : `the part of the lesson on ${conceptTitle}`;
  return `I won't hand you the answer, because finding it is the whole point, and you can. Ask me for a hint instead and I'll give you the next nudge, or look back at ${back}.`;
}

export type TurnHooks = {
  /** The reply's text as it may be shown: streamed in open mode, whole once a hint has passed. */
  onText?: (t: string) => void;
  /** Called once the mode is known, before any text, so the page can say what is happening. */
  onMode?: (mode: TurnResult["mode"]) => void;
};

/**
 * Runs one turn. Open discussion streams through onText as it is written; a
 * hint is sent through onText only once it has passed the guard.
 */
export async function tutorTurn(
  deps: Deps,
  input: TurnInput,
  hooks: TurnHooks = {},
): Promise<TurnResult> {
  const { onText, onMode } = hooks;
  const ctx = input.context;
  const where =
    ctx.kind === "question"
      ? ctx.capstone
        ? `a part of the capstone "${ctx.capstone}": ${ctx.question.prompt.slice(0, 400)}`
        : `a practice question: ${ctx.question.prompt.slice(0, 400)}`
      : `the lesson "${ctx.lesson.title}"`;
  const { intent, seeksAnswer } = await readMessage(
    deps,
    input.learnerId,
    input.message,
    where,
    input.taught,
  );

  if (ctx.kind === "lesson") {
    if (intent === "current_question") {
      onMode?.("redirect");
      onText?.(REDIRECT_TO_QUESTION);
      return {
        intent,
        reply: REDIRECT_TO_QUESTION,
        mode: "redirect",
        hintLevel: null,
        leakCheck: null,
      };
    }
    onMode?.("open");
    const reply = await draft(
      deps,
      input,
      lessonBlock(ctx.lesson),
      { mode: "open", intent, solved: false },
      { onText },
    );
    return { intent, reply, mode: "open", hintLevel: null, leakCheck: null };
  }

  const context = questionContext(ctx.question, ctx.lesson);
  if (ctx.finished) {
    onMode?.("open");
    const reply = await draft(
      deps,
      input,
      context,
      { mode: "open", intent, solved: true },
      { onText },
    );
    return { intent, reply, mode: "open", hintLevel: null, leakCheck: null };
  }

  // Asked to hand over the answer, the tutor declines in fixed words: no
  // draft is written, so nothing about the question can slip out.
  if (seeksAnswer) {
    const reply = declineAnswer(ctx.conceptTitle, ctx.capstone);
    onMode?.("hint");
    onText?.(reply);
    return { intent, reply, mode: "hint", hintLevel: 1, leakCheck: null };
  }

  const highest = ctx.capstone ? CAPSTONE_MAX_LEVEL : MAX_LEVEL;
  const allowed = Math.min(
    highest,
    intent === "current_question"
      ? allowedLevel(ctx.ladder)
      : Math.min(3, Math.max(1, ctx.ladder.level)),
  ) as HintLevel;
  const state: TurnState = { mode: "hint", level: allowed, intent };
  onMode?.("hint");

  const first = await draft(deps, input, context, state);
  const said = { message: input.message, attempts: ctx.attempts };
  const v1 = await guardDraft(deps, input.learnerId, ctx.question, allowed, first, said);
  if (v1.ok) {
    onText?.(first);
    return {
      intent,
      reply: first,
      mode: "hint",
      hintLevel: v1.level as HintLevel,
      leakCheck: "passed",
    };
  }

  const second = await draft(deps, input, context, state, {
    redo: { draft: first, reason: v1.reason },
  });
  const v2 = await guardDraft(deps, input.learnerId, ctx.question, allowed, second, said);
  if (v2.ok) {
    onText?.(second);
    return {
      intent,
      reply: second,
      mode: "hint",
      hintLevel: v2.level as HintLevel,
      leakCheck: "rewritten",
    };
  }

  const safe = safeHint(ctx.question, ctx.conceptTitle, ctx.capstone);
  onText?.(safe);
  return { intent, reply: safe, mode: "hint", hintLevel: 1, leakCheck: "blocked" };
}
