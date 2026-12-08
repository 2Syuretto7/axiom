/**
 * The question formats, as Arnav set, in two Systems:
 *
 * - System One is quick and timed. A fluency question is multiple choice:
 *   four options and one right answer, or a typed answer (an expression or a
 *   word) served as a choice of four, allowing 15 to 45 seconds. A
 *   reasoning question may be a short typed answer (a number, a formula, a
 *   word, a truth table or a verdict on validity), allowing 45 seconds to
 *   three and a half minutes, each its own.
 * - System Two is slow, with no clock: a long reasoning answer, a proof or a
 *   written argument graded against its rubric.
 *
 * A reasoning question is never a choice. A batch's questions are rewritten
 * to these formats one batch at a time. Until a batch is listed in
 * FORMATS_ENFORCED, its breaches are reported as warnings; once it is, they
 * are errors that fail the build.
 */
import { isLongAnswer } from "@/lib/assess/answers";
import { asChoice, isTyped, OPTIONS } from "@/lib/assess/choices";
import { seeded } from "@/lib/assess/variants/random";
import { normaliseWord } from "@/lib/assess/word";
import { TIMING } from "@/lib/learn/mastery";
import type { Content, ItemInfo } from "./load";

/** Batches whose questions must already meet the formats. */
export const FORMATS_ENFORCED: ReadonlySet<string> = new Set<string>([
  "foundations-1",
  "foundations-2",
  "foundations-3",
  "foundations-4",
  "foundations-5",
  "foundations-6",
  "foundations-7",
  "foundations-8",
  "foundations-9",
  "foundations-10",
]);

/**
 * Typed answers that are a choice of two in disguise: half of all guesses are
 * right. A validity question asks for a counterexample as well, so it uses
 * the validity kind, not a word.
 */
const BINARY_WORDS: ReadonlySet<string> = new Set([
  "yes",
  "no",
  "true",
  "false",
  "valid",
  "invalid",
]);

/** Why an item breaks the formats, or null when it meets them. */
export function formatProblem(item: ItemInfo): string | null {
  const spec = item.answer;
  if (item.mode === "reasoning") {
    if (spec.kind === "choice")
      return "is a reasoning question, so it is a typed short or long answer, never a choice";
    if (spec.kind === "word" && BINARY_WORDS.has(normaliseWord(spec.expected)))
      return `is a reasoning question, so it asks for a term or a number, not "${spec.expected}", which is a choice of two`;
    if (isLongAnswer(spec)) {
      return item.seconds === undefined
        ? null
        : "is a long answer, System Two, so it has no clock: leave out seconds";
    }
    const { minSeconds, maxSeconds } = TIMING.short;
    if (item.seconds === undefined)
      return `is a short answer, System One, so it is timed: give it seconds, ${minSeconds} to ${maxSeconds}`;
    if (item.seconds < minSeconds || item.seconds > maxSeconds)
      return `is a short answer, System One, so it allows ${minSeconds} to ${maxSeconds} seconds, not ${item.seconds}`;
    return null;
  }
  if (spec.kind === "choice") {
    return spec.options.length === OPTIONS && spec.correct.length === 1
      ? null
      : `is a fluency question, a System One choice, so it needs ${OPTIONS} options and one right answer (it has ${spec.options.length} and ${spec.correct.length})`;
  }
  if (!isTyped(spec)) {
    return `is a fluency question, a System One choice, so it is a choice of ${OPTIONS} or a typed answer served as one, not a ${spec.kind} question`;
  }
  return asChoice(spec, item.wrong ?? [], seeded(1))
    ? null
    : `cannot make ${OPTIONS} options from its answer: name its wrong answers with wrong`;
}

/** Each item that breaks the formats, with its batch and why. */
export function formatBreaches(
  content: Pick<Content, "items" | "concepts">,
): Array<{ batch: string | null; message: string }> {
  return content.items.flatMap((item) => {
    const problem = formatProblem(item);
    if (!problem) return [];
    return [
      {
        batch: content.concepts.get(item.concept)?.batch ?? null,
        message: `item ${item.id} (${item.file}) ${problem}`,
      },
    ];
  });
}

/** Breaches in batches not yet rewritten: reported, but they do not fail the build. */
export function formatWarnings(
  content: Pick<Content, "items" | "concepts">,
  enforced: ReadonlySet<string> = FORMATS_ENFORCED,
): string[] {
  return formatBreaches(content)
    .filter((b) => !b.batch || !enforced.has(b.batch))
    .map((b) => b.message);
}
