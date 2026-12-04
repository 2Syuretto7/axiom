/**
 * The question formats, as Arnav set. System One (fluency) questions are
 * multiple choice: four options and one right answer, or a typed answer
 * (an expression or a word) served as a choice of four. System Two
 * (reasoning) questions are typed, short or long, and never a choice.
 *
 * A batch's questions are rewritten to these formats one batch at a time.
 * Until a batch is listed in FORMATS_ENFORCED, its breaches are reported as
 * warnings; once it is, they are errors that fail the build.
 */
import { asChoice, isTyped, OPTIONS } from "@/lib/assess/choices";
import { seeded } from "@/lib/assess/variants/random";
import type { Content, ItemInfo } from "./load";

/** Batches whose questions must already meet the formats. */
export const FORMATS_ENFORCED: ReadonlySet<string> = new Set<string>([
  "foundations-1",
  "foundations-2",
  "foundations-3",
]);

/** Why an item breaks the formats, or null when it meets them. */
export function formatProblem(item: ItemInfo): string | null {
  const spec = item.answer;
  if (item.mode === "reasoning") {
    return spec.kind === "choice"
      ? "is System Two, so it is a typed short or long answer, never a choice"
      : null;
  }
  if (spec.kind === "choice") {
    return spec.options.length === OPTIONS && spec.correct.length === 1
      ? null
      : `is System One, so it needs ${OPTIONS} options and one right answer (it has ${spec.options.length} and ${spec.correct.length})`;
  }
  if (!isTyped(spec)) {
    return `is System One, so it is a choice of ${OPTIONS} or a typed answer served as one, not a ${spec.kind} question`;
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
