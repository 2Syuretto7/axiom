import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CapstoneWork, type PartView, type ResultView } from "@/components/capstone/capstone-work";
import { AppShell } from "@/components/layout/app-shell";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { CRITERIA } from "@/lib/assess/rubric";
import { requireLearnerId } from "@/lib/auth/session";
import { partFeedback } from "@/lib/capstone/grade";
import { capstoneState } from "@/lib/capstone/store";
import { batchTitle } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { conceptTitles, learning, openCapstone } from "@/lib/learn/app";
import { capstoneMayBegin, capstoneSettlesAt } from "@/lib/learn/engine";
import { learnerSettings, loadSnapshot } from "@/lib/learn/store";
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
  const [state, snapshot, settings] = await Promise.all([
    capstoneState(db(), learnerId, capstone.id),
    loadSnapshot(db(), learnerId),
    learnerSettings(db(), learnerId),
  ]);
  const timeZone = settings.timeZone ?? DEFAULT_TIME_ZONE;
  const restUntil = state.restUntil
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone,
      }).format(state.restUntil)
    : null;
  // It opens once its ideas have all passed Practice, three days after the last lesson it
  // closes, or sooner when no new lesson can come first (lib/learn/engine.ts).
  const { graph } = learning();
  const notYet = capstone.closes.filter((id) => !snapshot.progress.get(id)?.practisedAt);
  const locked = state.status === "new" && !capstoneMayBegin(graph, snapshot, capstone.id);
  const engineCapstone = graph.capstones?.find((c) => c.id === capstone.id);
  const settles = engineCapstone ? capstoneSettlesAt(graph, snapshot, engineCapstone) : null;
  const opensOn = settles
    ? new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
        timeZone,
      }).format(settles)
    : null;
  const writing = state.status === "new" || state.status === "writing";
  const tutor = writing && !locked && tutorAvailable();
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
          {notYet.length > 0 ? (
            <p className="max-w-measure text-body text-fg-secondary">
              It opens once every idea it brings together has passed Practice, and three days after
              the last lesson it closes, so that it asks what you have kept rather than what you
              have just read. Still to practise: {conceptTitles(notYet)}. Learn brings you here as
              soon as it opens.
            </p>
          ) : (
            <p className="max-w-measure text-body text-fg-secondary">
              Every idea it brings together has passed Practice. It opens
              {opensOn ? ` on ${opensOn}` : ""}, three days after the last lesson it closes, so that
              it asks what you have kept rather than what you have just read; sooner if no new
              lesson can come first. Learn brings you here as soon as it opens.
            </p>
          )}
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
    <AppShell tutor>
      <main id="main" className="flex-1 py-12 sm:py-20">
        <div className="mx-auto max-w-reading">
          <Suspense fallback={<p className="text-body text-fg-faint">Loading your capstone…</p>}>
            <Capstone params={params} />
          </Suspense>
        </div>
      </main>
    </AppShell>
  );
}
