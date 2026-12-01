import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CapstoneWork, type PartView, type ResultView } from "@/components/capstone/capstone-work";
import { Frame } from "@/components/layout/frame";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { CRITERIA } from "@/lib/assess/rubric";
import { requireLearnerId } from "@/lib/auth/session";
import { partFeedback } from "@/lib/capstone/grade";
import { capstoneState } from "@/lib/capstone/store";
import { batchTitle } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { conceptTitles, openCapstone } from "@/lib/learn/app";
import { learnerSettings, loadProgress } from "@/lib/learn/store";
import { DEFAULT_TIME_ZONE } from "@/lib/learn/time";
import { renderMarkdown } from "@/lib/math/markdown";
import { tutorAvailable } from "@/lib/tutor/app";

export async function generateMetadata({
  params,
}: PageProps<"/capstones/[capstoneId]">): Promise<Metadata> {
  const { capstoneId } = await params;
  return { title: openCapstone(capstoneId)?.title ?? "Capstone" };
}

/** Submitting starts grading in the background, which can take several minutes. */
export const maxDuration = 300;

/** The prose of a brief or prompt: paragraphs, lists and quotations from Markdown. */
const PROSE =
  "text-body text-fg [&_blockquote]:my-4 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_blockquote]:text-fg-secondary [&_li]:my-1.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_strong]:font-medium";

const duration = (minutes: number) =>
  minutes >= 90 ? `About ${Math.round(minutes / 30) / 2} hours` : `About ${minutes} minutes`;

async function Capstone({ params }: { params: Promise<{ capstoneId: string }> }) {
  const { capstoneId } = await params;
  const capstone = openCapstone(capstoneId);
  if (!capstone) notFound();
  const learnerId = await requireLearnerId();
  const [state, progress, settings] = await Promise.all([
    capstoneState(db(), learnerId, capstone.id),
    loadProgress(db(), learnerId),
    learnerSettings(db(), learnerId),
  ]);
  const restUntil = state.restUntil
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: settings.timeZone ?? DEFAULT_TIME_ZONE,
      }).format(state.restUntil)
    : null;
  const notYet = capstone.closes.filter((id) => !progress.get(id)?.masteredAt);
  const locked = state.status === "new" && notYet.length > 0;
  const writing = state.status === "new" || state.status === "writing";
  const tutor = writing && !locked ? await tutorAvailable() : false;
  const kind = capstone.kind === "mini" ? "Mini-capstone" : "Capstone";

  const parts: PartView[] = capstone.parts.map((p, i) => ({
    id: p.id,
    n: i + 1,
    title: p.title,
    promptHtml: renderMarkdown(p.prompt),
    criteria: p.answer.rubric.map((r) => {
      const c = CRITERIA[p.answer.genre][r.criterion];
      return { id: r.criterion, label: c?.label ?? r.criterion, describes: c?.describes ?? "" };
    }),
  }));

  // What was graded last, shown while revising, resting or passed, and under a new grading.
  const graded = state.lastGraded;
  const result: ResultView | null = graded
    ? {
        draft: graded.draft,
        passed: !!graded.feedback.passed,
        score: graded.feedback.score ?? 0,
        parts: capstone.parts.map((p) => {
          const g = graded.feedback.parts?.[p.id];
          return {
            id: p.id,
            feedback: g ? partFeedback(g, graded.answers[p.id] ?? "") : null,
            correct: g?.shown.correct ?? false,
          };
        }),
      }
    : null;

  const current = state.current;
  const answers = Object.fromEntries(
    capstone.parts.map((p) => [p.id, current?.answers[p.id] ?? ""]),
  );

  return (
    <article className="space-y-12">
      <header className="space-y-4">
        <Eyebrow>
          {kind} · {batchTitle(capstone.batch)}
        </Eyebrow>
        <h1 className="text-h3 sm:text-h3-large">{capstone.title}</h1>
        <p className="max-w-measure text-lead text-fg-secondary">{capstone.dek}</p>
        <p
          className="font-mono text-mono-label uppercase text-fg-faint"
          data-testid="capstone-meta"
        >
          {duration(capstone.minutes)} · {capstone.parts.length} parts · Graded by rubric
        </p>
      </header>

      <section aria-labelledby="brief" className="border-t border-line pt-8">
        <h2 id="brief" className="font-mono text-mono-section uppercase text-fg-faint">
          The brief
        </h2>
        <div
          className={`mt-4 max-w-measure ${PROSE}`}
          data-testid="brief"
          // Rendered on the server by renderMarkdown, which escapes raw HTML.
          dangerouslySetInnerHTML={{ __html: renderMarkdown(capstone.brief) }}
        />
      </section>

      {locked ? (
        <section className="space-y-4 border-t border-line pt-8" data-testid="capstone-locked">
          <h2 className="text-section-title">Not open yet</h2>
          <p className="max-w-measure text-body text-fg-secondary">
            It opens once every idea it brings together is mastered. Still to master:{" "}
            {conceptTitles(notYet)}. Learn brings you here as soon as it opens.
          </p>
          <TextLink href="/">Back to Learn</TextLink>
        </section>
      ) : (
        <CapstoneWork
          key={`${state.status}:${state.current?.draft ?? 0}`}
          capstoneId={capstone.id}
          parts={parts}
          status={state.status}
          answers={answers}
          submissionsLeft={state.submissionsLeft}
          submittedThisRound={state.submittedThisRound}
          restUntil={restUntil}
          error={state.current?.feedback.error ?? null}
          result={result}
          tutor={tutor}
        />
      )}
    </article>
  );
}

export default function CapstonePage({ params }: PageProps<"/capstones/[capstoneId]">) {
  return (
    <Frame
      headerRight={
        <nav aria-label="Pages" className="flex items-center gap-6">
          <TextLink href="/portfolio" className="text-small">
            Portfolio
          </TextLink>
          <TextLink href="/" className="text-small">
            Home
          </TextLink>
        </nav>
      }
    >
      <main id="main" className="flex-1 py-12 sm:py-20">
        <div className="mx-auto max-w-reading">
          <Suspense fallback={<p className="text-body text-fg-faint">Loading your capstone…</p>}>
            <Capstone params={params} />
          </Suspense>
        </div>
      </main>
    </Frame>
  );
}
