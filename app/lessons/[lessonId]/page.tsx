import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";
import { SessionCheck } from "@/components/auth/session-check";
import { AppShell } from "@/components/layout/app-shell";
import { lessonComponents } from "@/components/lesson/mdx-components";
import { Eyebrow } from "@/components/ui/eyebrow";
import {
  batchTitle,
  compileLessonParts,
  findLesson,
  lessonSequence,
  readLessonBody,
} from "@/lib/content/lessons";
import { splitLesson } from "@/lib/content/sections";
import { LessonEnd, LessonState, OpeningReview, PracticeNote, SectionPractice } from "./practice";

/** Grading a written answer, with a second opinion or on appeal, can take a minute or two. */
export const maxDuration = 300;

export function generateStaticParams() {
  return lessonSequence().map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/lessons/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: findLesson(lessonId)?.title ?? "Lesson" };
}

/**
 * One part of the lesson text: the opening, or a section with its heading,
 * compiled from MDX with its formulas typeset, once per build.
 */
async function LessonPart({ id, index }: { id: string; index: number }) {
  "use cache";
  cacheLife("max");
  const parts = await compileLessonParts(id);
  const Part = parts?.[index];
  if (!Part) notFound();
  return <Part components={lessonComponents} />;
}

/**
 * When Learn arrives here from another lesson, a sentence saying how this one
 * builds on it: the lesson's bridge from that lesson, or its general bridge.
 */
async function Bridge({
  lessonId,
  searchParams,
}: {
  lessonId: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { from } = await searchParams;
  if (typeof from !== "string") return null;
  const lesson = findLesson(lessonId);
  const previous = findLesson(from);
  const text = lesson?.bridges?.[from] ?? lesson?.bridge;
  if (!lesson || !previous || !text) return null;
  return (
    <aside className="mt-8 border-t border-accent-500 pt-4" data-testid="bridge">
      <Eyebrow>From {previous.title}</Eyebrow>
      <p className="mt-2 text-body text-fg-secondary">{text}</p>
    </aside>
  );
}

export default async function LessonPage({
  params,
  searchParams,
}: PageProps<"/lessons/[lessonId]">) {
  const { lessonId } = await params;
  const lesson = findLesson(lessonId);
  if (!lesson) notFound();

  const inBatch = lessonSequence().filter((l) => l.batch === lesson.batch);
  const position = inBatch.findIndex((l) => l.id === lesson.id) + 1;
  // The opening, then each section; questions follow every section but the last (its summary).
  const parts = splitLesson(readLessonBody(lesson));

  return (
    // No footer, as in Bedrock: the eyebrow says where the lesson sits, and the lesson ends
    // with its last block's rule, which a footer's rule would only draw again.
    <AppShell tutor>
      <Suspense fallback={null}>
        <SessionCheck />
      </Suspense>
      <main id="main" className="py-12 sm:py-20">
        <article className="mx-auto max-w-reading">
          <header className="border-b border-line pb-10">
            <Eyebrow>
              {`${batchTitle(lesson.batch)} · Lesson ${position} of ${inBatch.length} · ${lesson.minutes} min`}
            </Eyebrow>
            <h1 className="mt-4 text-h3 sm:text-h3-large">{lesson.title}</h1>
            <p className="mt-4 text-lead text-fg-secondary">{lesson.dek}</p>
            <Suspense fallback={null}>
              <LessonState lessonId={lesson.id} />
            </Suspense>
            <Suspense fallback={null}>
              <Bridge lessonId={lesson.id} searchParams={searchParams} />
            </Suspense>
            <Suspense fallback={null}>
              <PracticeNote lessonId={lesson.id} />
            </Suspense>
          </header>
          <Suspense fallback={null}>
            <OpeningReview lessonId={lesson.id} />
          </Suspense>
          <div className="lesson-body text-reading text-fg">
            {parts.map((part, index) => {
              const section = part.heading === null ? -1 : lesson.sections.indexOf(part.heading);
              return (
                <Fragment key={index}>
                  <LessonPart id={lesson.id} index={index} />
                  {section >= 0 && section < lesson.sections.length - 1 ? (
                    <Suspense fallback={null}>
                      <SectionPractice lessonId={lesson.id} section={section} />
                    </Suspense>
                  ) : null}
                </Fragment>
              );
            })}
          </div>
          <Suspense fallback={null}>
            <LessonEnd lessonId={lesson.id} />
          </Suspense>
        </article>
      </main>
    </AppShell>
  );
}
