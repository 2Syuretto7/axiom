import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { callJson, CutOffError, OutageError, RefusalError, type Caller } from "./claude";
import { codeCheck, type Key } from "./codeCheck";
import type { LessonQuestion, TutorLesson } from "./lesson";
import {
  CHECK_WORKING_INSTRUCTIONS,
  INTENT_INSTRUCTIONS,
  LEAK_CHECK_INSTRUCTIONS,
  LEVEL_NAMES,
  LINES,
  SCHEMAS,
  SOLVE_INSTRUCTIONS,
  TUTOR_INSTRUCTIONS,
  WORDS,
} from "./prompts";
import { formatTranscript, parseTranscript, renderMarkdown, renderTranscript } from "./render";
import * as store from "./store";
import { wrap } from "./tags";

// One turn of the tutor. The server decides everything that matters for safety: which mode the
// turn is in, the largest hint allowed, whether a draft is shown. The model only writes.

export type TurnEvent =
  | { type: "mode"; mode: "hint" | "open" }
  | { type: "text"; text: string }
  | {
      type: "done";
      id: string;
      html: string;
      learnerHtml: string;
      hintLevel: number | null;
      solved: boolean;
      solutionShown: boolean;
    }
  | { type: "error"; message: string };

export type TurnInput = {
  place: store.Place;
  lesson: TutorLesson;
  /** The lesson's own question at this place, if the place is one of its exercises. */
  lessonQuestion: LessonQuestion | null;
  message: string;
  work: string | null;
  solution: boolean;
  transcript: { text: string; question: string; photoIds: string[]; images: string[] } | null;
};

export type Intent = { intent: "current_question" | "lesson_theory" | "future_concept" | "other"; seeks_answer: boolean };
type Leak = { reason: string; level: number; gives_answer: boolean };
type Verdict = { verdict: "right" | "wrong" | "unfinished" | "answer_only" | "none"; first_wrong_line: number | null; reason: string };
type Solve = { answer: string; also_accepted: string[]; kind: Key["kind"]; solution: string; confident: boolean };

const HINT_CEILING = 3;

// ---------------------------------------------------------------------------------------------
// What the tutor is told

export function keyInWords(key: NonNullable<store.Conversation["key"]>): string {
  let text: string;
  if (key.kind === "proof") {
    text = `The learner writes a proof. Any correct proof is right. A reference proof:\n\n${key.solution}`;
  } else {
    const also = key.alsoAccepted.length ? ` (also accepted: ${key.alsoAccepted.join("; ")})` : "";
    text = `The answer is ${key.answer}${also}.`;
  }
  if (!key.confident) text += "\nThis key is the tutor's own working, marked not confident: it may be wrong.";
  return text;
}

function contextBlock(lesson: TutorLesson, questionText: string | null, conv: store.Conversation | null, q: LessonQuestion | null) {
  const parts = [wrap("lesson", `# ${lesson.title}\n\n${lesson.markdown}`)];
  if (questionText !== null) {
    parts.push(wrap("question", questionText));
    if (conv?.key) {
      parts.push(wrap("answer_key", keyInWords(conv.key)));
      parts.push(wrap("worked_solution", conv.key.solution));
    }
    if (q?.hint) parts.push(wrap("authored_hints", `Hint 1: ${q.hint}`));
  }
  return parts.join("\n\n");
}

/** The learner's lines for the working check: the confirmed transcript, or their typed message. */
function learnerLines(input: TurnInput): { n: number; text: string }[] {
  if (input.transcript) return parseTranscript(input.transcript.text);
  const source = [input.work ?? "", input.message].filter((s) => s.trim()).join("\n");
  return source
    .split("\n")
    .filter((l) => l.trim())
    .map((text, i) => ({ n: i + 1, text }));
}

type Mode = "hint" | "open" | "solution";

export function turnBlock(opts: {
  ideas: string[];
  work: string | null;
  transcript: string | null;
  modeLine: string | null;
  seeksAnswer: boolean;
  intent: Intent["intent"];
  extra: string[];
}): string {
  const lines: string[] = [];
  if (opts.ideas.length) lines.push(`Ideas the learner has met so far: ${opts.ideas.join(", ")}.`);
  if (opts.work) lines.push(wrap("learner_draft", opts.work, `note="The learner's answer as it stands in the box now, not yet submitted."`));
  if (opts.modeLine) lines.push(opts.modeLine);
  if (opts.seeksAnswer) lines.push(LINES.seeksAnswer);
  lines.push(`The learner's message is classified as: ${opts.intent.replace("_", " ")}.`);
  lines.push(...opts.extra);
  if (opts.transcript) lines.push(LINES.photos, wrap("learner_working", opts.transcript));
  return `<turn>\n${lines.join("\n")}\n</turn>`;
}

type Msg = Anthropic.Beta.BetaMessageParam;

/** The last 12 messages, learner turns wrapped, same-role turns folded, a leading tutor turn dropped. */
export function historyMessages(history: store.StoredMessage[]): Msg[] {
  const out: { role: "user" | "assistant"; text: string }[] = [];
  for (const m of history.slice(-12)) {
    const role = m.role === "learner" ? "user" : "assistant";
    let text: string;
    if (m.role === "learner") {
      const body = m.kind === "solution_request" ? "(The learner pressed Solution.)" : m.content;
      text = wrap("learner_message", body);
      if (m.transcript) text += `\n${LINES.photos}\n${wrap("learner_working", m.transcript)}`;
    } else {
      text = m.content;
    }
    const last = out.at(-1);
    if (last && last.role === role) last.text += `\n\n${text}`;
    else out.push({ role, text });
  }
  while (out[0]?.role === "assistant") out.shift();
  return out.map((m) => ({ role: m.role, content: m.text }));
}

function finalMessages(history: Msg[], turnText: string, images: string[]): Msg[] {
  const blocks: Anthropic.Beta.BetaContentBlockParam[] = images.map((data) => ({
    type: "image",
    source: { type: "base64", media_type: "image/jpeg", data },
  }));
  const messages = [...history];
  const last = messages.at(-1);
  if (last && last.role === "user") {
    messages.pop();
    blocks.unshift({ type: "text", text: String(last.content) });
  }
  blocks.push({ type: "text", text: turnText });
  return [...messages, { role: "user", content: blocks }];
}

// ---------------------------------------------------------------------------------------------
// The checks

export async function readIntent(call: Caller, lesson: TutorLesson, questionText: string | null, message: string): Promise<Intent> {
  const where =
    questionText === null
      ? `the lesson "${lesson.title}"`
      : `a question in the lesson "${lesson.title}": ${questionText.slice(0, 400)}`;
  const ideas = lesson.ideas.length ? ` Ideas taught so far: ${lesson.ideas.join(", ")}.` : "";
  try {
    const result = await callJson<Intent>(call, {
      job: "intent",
      system: [INTENT_INSTRUCTIONS],
      messages: [{ role: "user", content: `The learner is looking at ${where}.${ideas}\n\n${wrap("learner_message", message)}` }],
      schema: SCHEMAS.intent,
    });
    if (!["current_question", "lesson_theory", "future_concept", "other"].includes(result.intent)) throw new Error("bad intent");
    return { intent: result.intent, seeks_answer: Boolean(result.seeks_answer) };
  } catch {
    // The intent reader fails safe: about the question, not seeking the answer, so the guard still runs.
    return { intent: "current_question", seeks_answer: false };
  }
}

export async function judge(
  call: Caller,
  opts: { question: string; key: Key | null; keyWords: string; work: string; message: string; draft: string },
): Promise<Leak> {
  const parts = [
    wrap("question", opts.question),
    wrap("answer_key", opts.keyWords),
    wrap("worked_solution", opts.key?.solution ?? ""),
    `Largest hint allowed: level ${HINT_CEILING} (${LEVEL_NAMES[HINT_CEILING]}).`,
  ];
  if (opts.work) parts.push(wrap("learner_working", opts.work));
  if (opts.message) parts.push(wrap("learner_message", opts.message));
  parts.push(wrap("draft", opts.draft));
  let result: Leak;
  try {
    result = await callJson<Leak>(call, {
      job: "leak_check",
      system: [LEAK_CHECK_INSTRUCTIONS],
      messages: [{ role: "user", content: parts.join("\n\n") }],
      schema: SCHEMAS.leak,
    });
  } catch (error) {
    if (error instanceof SyntaxError) return { reason: "The check could not be read.", level: 4, gives_answer: true };
    return { reason: "The check could not be made.", level: 4, gives_answer: true };
  }
  if (typeof result?.level !== "number" || typeof result?.gives_answer !== "boolean") {
    return { reason: "The check could not be read.", level: 4, gives_answer: true };
  }
  return result;
}

async function checkWorking(call: Caller, question: string, keyWords: string, lines: { n: number; text: string }[]): Promise<Verdict | null> {
  try {
    const result = await callJson<Verdict>(call, {
      job: "check_working",
      system: [CHECK_WORKING_INSTRUCTIONS],
      messages: [
        {
          role: "user",
          content: [wrap("question", question), wrap("answer_key", keyWords), wrap("learner_working", formatTranscript(lines))].join("\n\n"),
        },
      ],
      schema: SCHEMAS.check,
    });
    return result;
  } catch {
    return null;
  }
}

/** The private solve, once per question, kept on the server as the key. */
export async function solveQuestion(call: Caller, lesson: TutorLesson, question: string, hostSolution: string | null) {
  let text = wrap("question", question);
  if (hostSolution) text += `\n\nThe lesson's own worked solution, for you to check against and state the final answer from:\n${wrap("worked_solution", hostSolution)}`;
  const result = await callJson<Solve>(call, {
    job: "solve",
    system: [SOLVE_INSTRUCTIONS, wrap("lesson", `# ${lesson.title}\n\n${lesson.markdown}`)],
    messages: [{ role: "user", content: text }],
    schema: SCHEMAS.solve,
  });
  return {
    answer: result.answer ?? "",
    alsoAccepted: Array.isArray(result.also_accepted) ? result.also_accepted : [],
    kind: result.kind ?? "other",
    solution: hostSolution ?? result.solution ?? "",
    source: hostSolution ? ("host" as const) : ("tutor" as const),
    confident: hostSolution ? true : Boolean(result.confident),
  };
}

// ---------------------------------------------------------------------------------------------
// The turn

function errorWords(error: unknown) {
  if (error instanceof RefusalError) return WORDS.errors.refusal;
  if (error instanceof OutageError || error instanceof CutOffError) return WORDS.errors.outage;
  return WORDS.errors.other;
}

export async function runTurn(input: TurnInput, call: Caller, emit: (e: TurnEvent) => void): Promise<void> {
  try {
    await turn(input, call, emit);
  } catch (error) {
    console.error("tutor turn failed:", error instanceof Error ? error.name : "unknown");
    emit({ type: "error", message: errorWords(error) });
  }
}

async function turn(input: TurnInput, call: Caller, emit: (e: TurnEvent) => void) {
  const { place, lesson, lessonQuestion } = input;
  const isQuestion = place.questionId !== null;

  // The question: the lesson's own, or else from a photo or the first message.
  let conv = await store.openConversation(place, lessonQuestion?.prompt ?? null);
  if (isQuestion && !conv.question) {
    const q = input.transcript?.question?.trim() || input.message.trim() || null;
    if (q) {
      await store.setQuestion(conv.id, q);
      conv = { ...conv, question: q };
    }
  }
  const questionText = isQuestion ? conv.question : null;

  // The answer key: the private solve, once per question.
  if (isQuestion && questionText && !conv.key) {
    try {
      const key = await solveQuestion(call, lesson, questionText, lessonQuestion?.solution ?? null);
      await store.setKey(conv.id, key);
      conv = { ...conv, key };
    } catch {
      // No key yet: the question cannot be marked solved this turn; the next turn tries again.
    }
  }
  const key: Key | null = conv.key;
  const keyWords = conv.key ? keyInWords(conv.key) : "No answer key could be made for this question.";
  const confident = Boolean(conv.key?.confident);

  const history = historyMessages(await store.loadMessages(place, 40));
  const system = [TUTOR_INSTRUCTIONS, contextBlock(lesson, questionText, conv, lessonQuestion)];
  const transcriptText = input.transcript?.text ?? null;
  const images = input.transcript?.images ?? [];
  const learnerContent = input.solution ? "Solution" : input.message;
  const learnerHtml =
    (input.solution ? "<p>Solution</p>" : input.message ? renderMarkdown(input.message) : "") +
    (transcriptText ? renderTranscript(transcriptText) : "");
  const effort = conv.key?.kind === "proof" ? ("high" as const) : undefined;
  const learnerRecord = {
    kind: input.solution ? ("solution_request" as const) : transcriptText ? ("transcript" as const) : ("message" as const),
    content: learnerContent,
    transcript: transcriptText,
    photoIds: input.transcript?.photoIds ?? [],
  };

  const finish = async (reply: string, meta: { intent: string | null; hintLevel: number | null; leakCheck: string | null }, state: { solved: boolean; solutionShown: boolean }) => {
    const { tutorId } = await store.saveTurn({
      place,
      conversationId: conv.id,
      learner: learnerRecord,
      tutor: { kind: "message", content: reply, ...meta },
      raiseHintTo: meta.hintLevel,
    });
    emit({ type: "done", id: tutorId, html: renderMarkdown(reply), learnerHtml, hintLevel: meta.hintLevel, ...state });
  };

  const stream = async (job: "reply" | "solution", turnText: string, e?: "high") => {
    const { text } = await call({
      job,
      system,
      messages: finalMessages(history, `${turnText}\n\n${wrap("learner_message", input.message)}`, images),
      onText: (t) => emit({ type: "text", text: t }),
      effort: e,
    });
    return text;
  };

  // Solution mode: only from the button. It streams as written, with no guard.
  if (input.solution && isQuestion) {
    emit({ type: "mode", mode: "open" });
    const extra = [LINES.solution];
    if (!confident) extra.push(LINES.keyNotConfident);
    const text = await stream(
      "solution",
      turnBlock({ ideas: lesson.ideas, work: input.work, transcript: transcriptText, modeLine: null, seeksAnswer: false, intent: "current_question", extra }),
    );
    await store.markSolutionShown(conv.id);
    await finish(text, { intent: "current_question", hintLevel: null, leakCheck: null }, { solved: conv.solved, solutionShown: true });
    return;
  }

  const intent: Intent = input.message.trim()
    ? await readIntent(call, lesson, questionText, input.message)
    : { intent: "current_question", seeks_answer: false };

  let mode: Mode = !isQuestion || conv.solved || conv.solutionShown ? "open" : "hint";
  const extra: string[] = [];
  let solvedNow = false;

  // Checking the working, on a hint-mode turn that brings working or an answer.
  if (mode === "hint" && key && questionText) {
    const lines = learnerLines(input);
    if (lines.length && (transcriptText || intent.intent === "current_question")) {
      const verdict = await checkWorking(call, questionText, keyWords, lines);
      if (verdict?.verdict === "right" && confident) {
        await store.markSolved(conv.id);
        solvedNow = true;
        mode = "open";
        extra.push(LINES.solvedNow);
      } else if (verdict?.verdict === "wrong" && verdict.first_wrong_line) {
        extra.push(LINES.failingLine(verdict.first_wrong_line, verdict.reason || "it does not hold"));
      } else if (verdict?.verdict === "unfinished") {
        extra.push(LINES.unfinished);
      } else if (verdict?.verdict === "answer_only" || (verdict?.verdict === "right" && !confident)) {
        extra.push(LINES.answerOnly);
      }
    }
  }
  if (isQuestion && !confident && !conv.solved && !conv.solutionShown) extra.push(LINES.keyNotConfident);

  emit({ type: "mode", mode: mode === "open" ? "open" : "hint" });

  if (mode === "open") {
    const modeLine = !isQuestion ? LINES.openLesson : solvedNow || conv.solved ? LINES.openSolved : LINES.openShown;
    const text = await stream(
      "reply",
      turnBlock({ ideas: lesson.ideas, work: input.work, transcript: transcriptText, modeLine, seeksAnswer: false, intent: intent.intent, extra }),
      effort,
    );
    await finish(text, { intent: intent.intent, hintLevel: null, leakCheck: null }, { solved: conv.solved || solvedNow, solutionShown: conv.solutionShown });
    return;
  }

  // Hint mode: a draft, checked by code and then by a judge; one rewrite; then a safe reply.
  const block = turnBlock({
    ideas: lesson.ideas,
    work: input.work,
    transcript: transcriptText,
    modeLine: LINES.hintQuestion,
    seeksAnswer: intent.seeks_answer,
    intent: intent.intent,
    extra,
  });
  const learnerWords = [input.message, input.work ?? "", transcriptText ?? ""].join("\n");
  const workForJudge = [input.work ?? "", transcriptText ?? ""].filter(Boolean).join("\n");

  const guard = async (draft: string): Promise<{ ok: true; level: number } | { ok: false; reason: string }> => {
    const caught = key ? codeCheck(draft, key, questionText ?? "", learnerWords) : null;
    if (caught) return { ok: false, reason: caught };
    const verdict = await judge(call, { question: questionText ?? "", key, keyWords, work: workForJudge, message: input.message, draft });
    if (verdict.gives_answer || verdict.level > HINT_CEILING) return { ok: false, reason: verdict.reason };
    return { ok: true, level: Math.max(0, Math.min(HINT_CEILING, Math.round(verdict.level))) };
  };

  const draftReply = async (rewrite: { reason: string; draft: string } | null) => {
    let text = `${block}\n\n${wrap("learner_message", input.message)}`;
    if (rewrite) {
      text += `\n\nYour previous draft for this turn was held back: ${rewrite.reason} Write a new reply that still helps the learner as much as it can, without that.\n${wrap("held_back_draft", rewrite.draft)}`;
    }
    const { text: draft } = await call({ job: "reply", system, messages: finalMessages(history, text, images), effort });
    return draft;
  };

  const first = await draftReply(null);
  let verdict = await guard(first);
  let reply: string;
  let level: number;
  let leakCheck: "passed" | "rewritten" | "blocked";
  if (verdict.ok) {
    reply = first;
    level = verdict.level;
    leakCheck = "passed";
  } else {
    const second = await draftReply({ reason: verdict.reason, draft: first });
    verdict = await guard(second);
    if (verdict.ok) {
      reply = second;
      level = verdict.level;
      leakCheck = "rewritten";
    } else {
      leakCheck = "blocked";
      if (lessonQuestion?.hint && !intent.seeks_answer) {
        reply = WORDS.authoredHint(lessonQuestion.hint);
        level = 1;
      } else if (intent.seeks_answer) {
        reply = WORDS.refusal;
        level = 0;
      } else {
        reply = WORDS.fallbackHint;
        level = 0;
      }
    }
  }
  emit({ type: "text", text: reply });
  await finish(reply, { intent: intent.intent, hintLevel: level, leakCheck }, { solved: false, solutionShown: false });
}
