import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PrintButton } from "@/components/capstone/print-button";
import { AppShell } from "@/components/layout/app-shell";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { numberLines } from "@/lib/assess/rubric";
import { requireLearnerId } from "@/lib/auth/session";
import { portfolio } from "@/lib/capstone/store";
import { batchTitle, getContent } from "@/lib/content/lessons";
import { db } from "@/lib/db/client";
import { learnerSettings } from "@/lib/learn/store";
import { DEFAULT_TIME_ZONE } from "@/lib/learn/time";
import { renderInline, renderMarkdown } from "@/lib/math/markdown";

export const metadata: Metadata = { title: "Portfolio" };

const PROSE =
  "text-body text-fg [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-4 [&_blockquote]:text-fg-secondary [&_li]:my-1 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_strong]:font-medium";

/** A written answer, typeset line by line as it was written. */
function Answer({ text }: { text: string }) {
  return (
    <div className="space-y-1.5 border-l-2 border-line pl-4" data-testid="portfolio-answer">
      {numberLines(text).map((line, i) => (
        <p
          key={i}
          className="text-body text-fg"
          // renderInline escapes raw HTML and runs KaTeX without trust.
          dangerouslySetInnerHTML={{ __html: renderInline(line) }}
        />
      ))}
    </div>
  );
}

async function Entries() {
  const learnerId = await requireLearnerId();
  const [entries, settings] = await Promise.all([
    portfolio(db(), learnerId),
    learnerSettings(db(), learnerId),
  ]);
  const capstones = getContent().capstones;
  const day = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: settings.timeZone ?? DEFAULT_TIME_ZONE,
  });

  const shown = entries.flatMap((e) => {
    const capstone = capstones.find((c) => c.id === e.capstoneId);
    return capstone ? [{ entry: e, capstone }] : [];
  });

  if (shown.length === 0) {
    return (
      <div className="mt-10 max-w-measure space-y-4" data-testid="portfolio-empty">
        <p className="text-body text-fg-secondary">
          Nothing here yet. Each capstone you pass is kept here, typeset and ready to print. The
          first closes Foundations 1, and Learn brings you to it once its ideas are mastered.
        </p>
        <TextLink href="/">Back to Learn</TextLink>
      </div>
    );
  }

  return (
    <>
      <div className="mt-6">
        <PrintButton />
      </div>
      {shown.map(({ entry, capstone }) => (
        <article
          key={capstone.id}
          aria-labelledby={`work-${capstone.id}`}
          className="mt-12 border-t border-line pt-8"
          data-testid="portfolio-entry"
        >
          <Eyebrow>
            {capstone.kind === "mini" ? "Mini-capstone" : "Capstone"} · {batchTitle(capstone.batch)}
          </Eyebrow>
          <h2 id={`work-${capstone.id}`} className="mt-2 text-section-title">
            {capstone.title}
          </h2>
          <p className="mt-2 text-small text-fg-secondary">
            Passed on {day.format(entry.gradedAt)} with {Math.round(entry.score * 100)} per cent
            {entry.draft > 1 ? `, at draft ${entry.draft}` : ", at the first submission"}.
          </p>
          {capstone.parts.map((part, i) => {
            const grade = entry.feedback.parts?.[part.id]?.shown;
            return (
              <section key={part.id} className="print-avoid-break mt-10 space-y-4">
                <p className="font-mono text-mono-label uppercase text-fg-faint">
                  Part {i + 1} · {part.title}
                </p>
                <div
                  className={`${PROSE} text-fg-secondary`}
                  // Rendered on the server by renderMarkdown, which escapes raw HTML.
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(part.prompt) }}
                />
                <Answer text={entry.answers[part.id] ?? ""} />
                {grade ? (
                  <p className="text-small text-fg-faint">
                    {grade.criteria.map((c) => `${c.label} ${c.score} of 2`).join(" · ")}
                  </p>
                ) : null}
              </section>
            );
          })}
        </article>
      ))}
    </>
  );
}

export default function PortfolioPage() {
  return (
    <AppShell>
      <main id="main" className="flex-1 pt-8 pb-20">
        <Eyebrow>Your work</Eyebrow>
        <h1 className="mt-3 text-page-title">Portfolio</h1>
        <p className="mt-3 max-w-measure text-body text-fg-secondary">
          Every capstone you have passed, in your own words, typeset and ready to print.
        </p>
        <Suspense fallback={<p className="mt-10 text-body text-fg-faint">Gathering your work…</p>}>
          <Entries />
        </Suspense>
      </main>
    </AppShell>
  );
}
