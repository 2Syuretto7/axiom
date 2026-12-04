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
import { conceptTitles, learning } from "@/lib/learn/app";
import { isOverTime, targetSeconds } from "@/lib/learn/mastery";
import { isMissedRecall, progressOf, solutionShown } from "@/lib/learn/settle";
import { ideaLine } from "@/lib/learn/stage-words";
import { loadStanding } from "@/lib/learn/standing";
import { isTimed, loadSnapshot, type SetItemState, type SetState } from "@/lib/learn/store";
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
    now,
    freshFollows = false,
  }: {
    label: string;
    closed: boolean;
    tutor: boolean;
    /** When the page is drawn, to say how much of a started question's time is left. */
    now: Date;
    /** A fresh question has been served in its place, after its solution was shown. */
    freshFollows?: boolean;
  },
): ComponentProps<typeof PracticeItem> {
  const answer = answerSchema.safeParse(i.lastAnswer);
  const quick = isTimed(i);
  const seconds = targetSeconds(i.key.seconds, i.mode);
  return {
    instanceId: i.instanceId,
    templateId: i.templateId,
    // A quick question still covered keeps its prompt on the server until Start.
    item: i.covered ? null : toPublicItem(i.instanceId, i.prompt.text, i.key.answer),
    label,
    mode: i.mode,
    clock: quick
      ? {
          seconds,
          elapsedMs: i.startedAt ? Math.max(0, now.getTime() - i.startedAt.getTime()) : null,
        }
      : null,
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
      timing:
        quick && i.startedAt && i.firstDurationMs !== null && i.firstCorrect
          ? {
              durationMs: i.firstDurationMs,
              seconds,
              overTime: isOverTime(i.firstDurationMs, i.key.seconds, i.mode),
            }
          : null,
    },
    closed,
    tutor,
  };
}

/**
 * The end of a set: how it went, where each concept stands, and the way on,
 * in Bedrock's words: "Lesson complete" when a lesson's own set is done.
 */
export async function PracticeSummary({
  set,
  learnerId,
  headingLevel = 2,
}: {
  set: SetState;
  learnerId: string;
  headingLevel?: 1 | 2;
}) {
  const now = new Date();
  const snapshot = await loadSnapshot(db(), learnerId, now);
  const standing = await loadStanding(db(), learnerId, learning().graph, snapshot);
  // Questions reported as faulty do not count either way, nor do fresh ones served after a solution.
  const counted = set.items.filter((i) => !i.voided && !i.replaces);
  const { total, done } = progressOf(set, set.items);
  const right = counted.filter((i) => i.firstScore !== null && i.firstScore >= 0.999).length;
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const lines = set.conceptIds.map((id) => {
    const idea = standing.ideas.get(id);
    return {
      id,
      line: idea
        ? ideaLine(idea, { since: set.createdAt, now, timeZone: standing.timeZone })
        : { text: "Not yet practised", mastered: false },
    };
  });
  return (
    <section className="space-y-8" aria-labelledby={`summary-${set.id}`} data-testid="summary">
      <div>
        <Heading id={`summary-${set.id}`} className="text-h3 sm:text-h3-large">
          {done !== total
            ? "Practice ended"
            : set.context === "lesson"
              ? "Lesson complete"
              : "Practice done"}
        </Heading>
        <p className="mt-4 text-lead text-fg-secondary">
          {right} of {counted.length} right first time.
        </p>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {lines.map(({ id, line }) => {
          return (
            <li
              key={id}
              data-idea={id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <span className="text-body text-fg">{conceptTitles([id])}</span>
              <StatusTag status={line.mastered ? "success" : "idle"}>{line.text}</StatusTag>
            </li>
          );
        })}
      </ul>
      <p className="max-w-measure text-body text-fg-secondary">
        {lines.every(({ line }) => line.mastered)
          ? "Learn will bring these back just before you would start to forget them."
          : set.conceptIds.every((id) => snapshot.progress.get(id)?.practisedAt)
            ? "Recall questions will bring these back on spaced days. An idea is mastered after two recalls in a row and its batch's mini-capstone."
            : "Learn will bring a little more practice in the recall questions that open your next lessons."}
      </p>
      <form action={learn} className="flex flex-wrap items-center gap-4">
        <TimeZoneField />
        <SubmitButton busy="Opening">Learn</SubmitButton>
        <TextLink href="/">Home</TextLink>
      </form>
    </section>
  );
}
