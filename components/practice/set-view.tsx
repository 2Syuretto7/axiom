import "server-only";
import type { ComponentProps } from "react";
import { learn } from "@/app/actions/learn";
import { TimeZoneField } from "@/components/learn/time-zone-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { StatusTag } from "@/components/ui/status-tag";
import { TextLink } from "@/components/ui/text-link";
import { answerSchema } from "@/lib/assess/answers";
import { toPublicItem } from "@/lib/assess/public-item";
import { db } from "@/lib/db/client";
import { conceptTitles } from "@/lib/learn/app";
import { isMissedRecall, progressOf, solutionShown } from "@/lib/learn/settle";
import { loadProgress, type SetItemState, type SetState } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/math/markdown";
import type { PracticeItem } from "./practice-item";

/**
 * What the browser needs to show one question of a set, as it stands. The
 * worked solution goes only once it is the learner's, and the answer key never.
 */
export function questionProps(
  i: SetItemState,
  {
    label,
    closed,
    tutor,
    freshFollows = false,
  }: {
    label: string;
    closed: boolean;
    tutor: boolean;
    /** A fresh question has been served in its place, after its solution was shown. */
    freshFollows?: boolean;
  },
): ComponentProps<typeof PracticeItem> {
  const answer = answerSchema.safeParse(i.lastAnswer);
  return {
    instanceId: i.instanceId,
    templateId: i.templateId,
    item: toPublicItem(i.instanceId, i.prompt.text, i.key.answer),
    label,
    mode: i.mode,
    seconds: i.key.seconds,
    hintsHtml: i.key.hints.slice(0, i.hintsShown).map((h) => renderMarkdown(h)),
    hintsTotal: i.key.hints.length,
    attempts: i.attempts,
    start: {
      solved: i.solved,
      revealed: i.revealed,
      voided: i.voided,
      solutionHtml: solutionShown(i) ? renderMarkdown(i.key.solution) : null,
      answer: answer.success ? answer.data : null,
      rightFirstTime: i.firstScore !== null && i.firstScore >= 0.999,
      missedRecall: isMissedRecall(i),
      freshFollows,
    },
    closed,
    tutor,
  };
}

/** The end of a set: how it went, where each concept stands, and the way on. */
export async function PracticeSummary({
  set,
  learnerId,
  headingLevel = 2,
}: {
  set: SetState;
  learnerId: string;
  headingLevel?: 1 | 2;
}) {
  const progress = await loadProgress(db(), learnerId);
  // Questions reported as faulty do not count either way, nor do fresh ones served after a solution.
  const counted = set.items.filter((i) => !i.voided && !i.replaces);
  const { total, done } = progressOf(set, set.items);
  const right = counted.filter((i) => i.firstScore !== null && i.firstScore >= 0.999).length;
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className="space-y-8" aria-labelledby={`summary-${set.id}`} data-testid="summary">
      <div>
        <Heading id={`summary-${set.id}`} className="text-h3 sm:text-h3-large">
          {done === total ? "Practice done" : "Practice ended"}
        </Heading>
        <p className="mt-4 text-lead text-fg-secondary">
          {right} of {counted.length} right first time.
        </p>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {set.conceptIds.map((id) => {
          const p = progress.get(id);
          const mastered = !!p?.masteredAt;
          const justNow = mastered && p!.masteredAt! >= set.createdAt;
          return (
            <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <span className="text-body text-fg">{conceptTitles([id])}</span>
              <StatusTag status={mastered ? "success" : "idle"}>
                {mastered ? (justNow ? "Mastered just now" : "Mastered") : "Not yet mastered"}
              </StatusTag>
            </li>
          );
        })}
      </ul>
      <p className="max-w-measure text-body text-fg-secondary">
        {set.conceptIds.every((id) => progress.get(id)?.masteredAt)
          ? "Learn will bring these back just before you would start to forget them."
          : "Learn will bring a little more practice before anything builds on this."}
      </p>
      <form action={learn} className="flex flex-wrap items-center gap-4">
        <TimeZoneField />
        <SubmitButton busy="Opening">Learn</SubmitButton>
        <TextLink href="/">Home</TextLink>
      </form>
    </section>
  );
}
