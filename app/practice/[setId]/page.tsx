import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { learn } from "@/app/actions/learn";
import { Frame } from "@/components/layout/frame";
import { PracticeItem } from "@/components/practice/practice-item";
import { TimeZoneField } from "@/components/learn/time-zone-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { StatusTag } from "@/components/ui/status-tag";
import { TextLink } from "@/components/ui/text-link";
import { toPublicItem } from "@/lib/assess/public-item";
import { requireLearnerId } from "@/lib/auth/session";
import { findLesson } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { conceptTitles } from "@/lib/learn/app";
import { tutorAvailable } from "@/lib/tutor/app";
import { loadProgress, readSet, type SetState } from "@/lib/learn/store";
import { renderMarkdown } from "@/lib/math/markdown";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Practice" };

/** Grading a written answer, with a second opinion or on appeal, can take a minute or two. */
export const maxDuration = 300;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function title(set: SetState): string {
  const names = conceptTitles(set.conceptIds);
  if (set.context === "lesson" && set.lessonId) return findLesson(set.lessonId)?.title ?? names;
  return names;
}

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

async function Summary({ set, learnerId }: { set: SetState; learnerId: string }) {
  const progress = await loadProgress(db(), learnerId);
  // Questions reported as faulty do not count either way.
  const counted = set.items.filter((i) => !i.voided);
  const right = counted.filter((i) => i.firstScore !== null && i.firstScore >= 0.999).length;
  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-h3 sm:text-h3-large">Practice done</h1>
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

async function Practice({ params }: { params: Promise<{ setId: string }> }) {
  const { setId } = await params;
  const learnerId = await requireLearnerId();
  const set = UUID.test(setId) ? await readSet(db(), learnerId, setId) : null;
  if (!set) notFound();

  const kind = set.context === "lesson" ? "Practice" : "Review";
  const header = (
    <header className="space-y-4">
      <Eyebrow>
        {kind} · {title(set)}
      </Eyebrow>
      <Progress set={set} />
    </header>
  );

  const current = set.items.find((i) => !i.solved && !i.revealed && !i.voided);
  const tutor = current ? await tutorAvailable() : false;
  if (set.completedAt || !current) {
    return (
      <div className="space-y-10">
        {header}
        <Summary set={set} learnerId={learnerId} />
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {header}
      <h1 className="sr-only">
        {kind}: {title(set)}
      </h1>
      <PracticeItem
        key={current.instanceId}
        instanceId={current.instanceId}
        templateId={current.templateId}
        item={toPublicItem(current.instanceId, current.prompt.text, current.key.answer)}
        position={current.position}
        total={set.items.length}
        mode={current.mode}
        seconds={current.key.seconds}
        hintsHtml={current.key.hints.slice(0, current.hintsShown).map((h) => renderMarkdown(h))}
        hintsTotal={current.key.hints.length}
        attempts={current.attempts}
        tutor={tutor}
      />
    </div>
  );
}

export default function PracticePage({ params }: PageProps<"/practice/[setId]">) {
  return (
    <Frame
      headerRight={
        <TextLink href="/" className="text-small">
          Home
        </TextLink>
      }
    >
      <main id="main" className="flex-1 py-12 sm:py-20">
        <div className="mx-auto max-w-reading">
          <Suspense fallback={<p className="text-body text-fg-faint">Loading your practice…</p>}>
            <Practice params={params} />
          </Suspense>
        </div>
      </main>
    </Frame>
  );
}
