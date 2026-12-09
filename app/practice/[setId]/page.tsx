import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { PageTutor } from "@/components/practice/page-tutor";
import { PracticeItem } from "@/components/practice/practice-item";
import { PracticeSummary, questionProps } from "@/components/practice/set-view";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireLearnerId } from "@/lib/auth/session";
import { db } from "@/lib/db/client";
import { conceptTitles } from "@/lib/learn/app";
import { progressOf, settledItems } from "@/lib/learn/settle";
import { tutorAvailable } from "@/lib/tutor/app";
import { readSet, type SetState } from "@/lib/learn/store";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Review" };

/** Grading a written answer, with a second opinion or on appeal, can take a minute or two. */
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function Progress({ set }: { set: SetState }) {
  return (
    <ol className="flex gap-1" aria-hidden="true">
      {set.items.map((i) => (
        <li
          key={i.instanceId}
          className={cn(
            "h-0.5 flex-1",
            i.solved ? "bg-fg" : i.revealed || i.voided ? "bg-fg-faint" : "bg-line",
          )}
        />
      ))}
    </ol>
  );
}

/**
 * A review: every question on one page, answered in turn or in any order,
 * and the summary under the last once all are done. A lesson's own practice
 * is not here but in the lesson, among its sections.
 */
async function Practice({ params }: { params: Promise<{ setId: string }> }) {
  const { setId } = await params;
  const learnerId = await requireLearnerId();
  const set = UUID.test(setId) ? await readSet(db(), learnerId, setId) : null;
  if (!set) notFound();
  if (set.lessonId) redirect(`/lessons/${set.lessonId}`);

  const closed = set.completedAt !== null;
  const tutor = !closed && tutorAvailable();
  const now = new Date();
  const settled = settledItems(set, set.items);
  const firstOpen = set.items.find((i) => !settled.get(i.instanceId));
  const { done: finished } = progressOf(set, set.items);
  return (
    <div className="space-y-10">
      <header className="space-y-4">
        <Eyebrow>Review · {conceptTitles(set.conceptIds)}</Eyebrow>
        <h1 className="text-h3 sm:text-h3-large">{conceptTitles(set.conceptIds)}</h1>
        <p className="text-body text-fg-secondary" data-testid="practice-note">
          {closed
            ? `${set.items.length} questions.`
            : `${finished} of ${set.items.length} questions done. Only your first answer to each one counts.`}
        </p>
        <Progress set={set} />
      </header>
      <div>
        {set.items.map((item, n) => (
          <PracticeItem
            key={item.instanceId}
            headingLevel={2}
            {...questionProps(item, {
              label: `Question ${n + 1} of ${set.items.length}`,
              closed,
              tutor,
              now,
            })}
          />
        ))}
      </div>
      {/* The last question's closing rule divides the summary from it: a heading's clearance (56px), no rule of its own. */}
      {closed ? (
        <div className="pt-4">
          <PracticeSummary set={set} learnerId={learnerId} />
        </div>
      ) : null}
      {tutor ? <PageTutor firstOpen={firstOpen?.instanceId} /> : null}
    </div>
  );
}

export default function PracticePage({ params }: PageProps<"/practice/[setId]">) {
  return (
    <AppShell tutor>
      <main id="main" className="flex-1 py-12 sm:py-20">
        <div className="mx-auto max-w-reading">
          <Suspense fallback={<p className="text-body text-fg-faint">Loading your review…</p>}>
            <Practice params={params} />
          </Suspense>
        </div>
      </main>
    </AppShell>
  );
}
