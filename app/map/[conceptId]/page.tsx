import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { StageList } from "@/components/map/stages";
import { StatusLabel } from "@/components/map/status";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { requireLearnerId } from "@/lib/auth/session";
import { getContent } from "@/lib/content/lessons";
import { loadConcept, type Connection, type ConceptDetail } from "@/lib/map/app";

export function generateStaticParams() {
  return [...getContent().concepts.keys()].map((conceptId) => ({ conceptId }));
}

export async function generateMetadata({
  params,
}: PageProps<"/map/[conceptId]">): Promise<Metadata> {
  const { conceptId } = await params;
  return { title: getContent().concepts.get(conceptId)?.title ?? "Concept" };
}

/** How each kind of link reads, from this concept's side. */
const LINK_WORDS: Record<string, { from: string; to: string }> = {
  revisits: { from: "Comes back to", to: "Is revisited in" },
  applies: { from: "Puts to use", to: "Is put to use in" },
  formalises: { from: "Makes exact", to: "Is made exact in" },
  contrasts: { from: "Contrasts with", to: "Contrasts with" },
};

function ConnectionList({ items, empty }: { items: Connection[]; empty: string }) {
  if (items.length === 0) return <p className="text-body text-fg-secondary">{empty}</p>;
  return (
    <ul className="border-t border-line">
      {items.map((x) => (
        <li
          key={x.concept.id}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line py-3"
        >
          <Link
            href={`/map/${x.concept.id}`}
            className="text-body text-fg underline-offset-4 hover:underline"
          >
            {x.concept.title}
          </Link>
          <StatusLabel status={x.concept.status} />
          {x.note ? <p className="w-full text-small text-fg-secondary">{x.note}</p> : null}
        </li>
      ))}
    </ul>
  );
}

function Memory({ c }: { c: ConceptDetail }) {
  if (c.recall === null || !c.nextReview) return null;
  const date = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: c.timeZone,
  }).format(c.nextReview);
  return (
    <section aria-labelledby="memory" className="mt-12">
      <h2 id="memory" className="font-mono text-mono-section uppercase text-fg-faint">
        Memory
      </h2>
      <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-body">
        <dt className="text-fg-secondary">Chance of recall today</dt>
        <dd className="font-mono">{Math.round(c.recall * 100)} per cent</dd>
        <dt className="text-fg-secondary">Next review</dt>
        <dd>{date}</dd>
      </dl>
    </section>
  );
}

async function Concept({ params }: { params: Promise<{ conceptId: string }> }) {
  const { conceptId } = await params;
  const learnerId = await requireLearnerId();
  const c = await loadConcept(learnerId, conceptId);
  if (!c) notFound();

  const canOpen = c.lessonId && c.status !== "locked";
  return (
    <article>
      <Eyebrow>
        {c.subject === "mathematics" ? "Mathematics" : "Philosophy"} · {c.course} · {c.batchTitle}
      </Eyebrow>
      <h1 className="mt-3 text-page-title">{c.title}</h1>
      <div className="mt-4">
        <StatusLabel status={c.status} />
      </div>
      <p className="mt-5 max-w-measure text-lead text-fg-secondary">{c.summary}</p>
      {canOpen ? (
        <div className="mt-8">
          <Button href={`/lessons/${c.lessonId}`} variant="secondary">
            Open the lesson
          </Button>
        </div>
      ) : null}

      <StageList
        stages={c.stages}
        masteredAt={c.masteredAt}
        lostAt={c.lostAt}
        lesson={c.lesson}
        timeZone={c.timeZone}
        now={new Date()}
      />

      <Memory c={c} />

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="needs">
          <h2 id="needs" className="mb-4 font-mono text-mono-section uppercase text-fg-faint">
            Builds on
          </h2>
          <ConnectionList items={c.requires} empty="Nothing: this is where it starts." />
        </section>
        <section aria-labelledby="opens">
          <h2 id="opens" className="mb-4 font-mono text-mono-section uppercase text-fg-faint">
            Opens the way to
          </h2>
          <ConnectionList items={c.unlocks} empty="Nothing yet in the ideas written so far." />
        </section>
      </div>

      {c.related.length > 0 ? (
        <section aria-labelledby="links" className="mt-12">
          <h2 id="links" className="mb-4 font-mono text-mono-section uppercase text-fg-faint">
            Connections
          </h2>
          <ul className="border-t border-line">
            {c.related.map((x) => (
              <li
                key={`${x.type}-${x.direction}-${x.concept.id}`}
                className="border-b border-line py-3"
              >
                <p className="text-small text-fg-secondary">
                  {LINK_WORDS[x.type]?.[x.direction] ?? x.type}{" "}
                  <Link
                    href={`/map/${x.concept.id}`}
                    className="text-fg underline-offset-4 hover:underline"
                  >
                    {x.concept.title}
                  </Link>
                </p>
                {x.note ? <p className="mt-1 text-body">{x.note}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}

export default async function ConceptPage({ params }: PageProps<"/map/[conceptId]">) {
  const { conceptId } = await params;
  const title = getContent().concepts.get(conceptId)?.title;
  if (!title) notFound();
  return (
    <AppShell>
      <main id="main" className="flex-1 pt-8 pb-20">
        <Suspense fallback={<p className="text-body text-fg-faint">Opening {title}…</p>}>
          <Concept params={params} />
        </Suspense>
      </main>
    </AppShell>
  );
}
