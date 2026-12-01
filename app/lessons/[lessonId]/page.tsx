import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SessionCheck } from "@/components/auth/session-check";
import { Frame } from "@/components/layout/frame";
import { lessonComponents } from "@/components/lesson/mdx-components";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { batchTitle, compileLessonById, findLesson, lessonSequence } from "@/lib/content/lessons";

export function generateStaticParams() {
  return lessonSequence().map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/lessons/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: findLesson(lessonId)?.title ?? "Lesson" };
}

/** The lesson text, compiled from MDX with its formulas typeset, once per build. */
async function LessonBody({ id }: { id: string }) {
  "use cache";
  cacheLife("max");
  const Content = await compileLessonById(id);
  if (!Content) notFound();
  return <Content components={lessonComponents} />;
}

export default async function LessonPage({ params }: PageProps<"/lessons/[lessonId]">) {
  const { lessonId } = await params;
  const lesson = findLesson(lessonId);
  if (!lesson) notFound();

  const inBatch = lessonSequence().filter((l) => l.batch === lesson.batch);
  const position = inBatch.findIndex((l) => l.id === lesson.id) + 1;

  return (
    <Frame
      headerRight={
        <TextLink href="/settings" className="text-small">
          Settings
        </TextLink>
      }
      footer={
        <Eyebrow as="span">
          {batchTitle(lesson.batch)} · Lesson {position} of {inBatch.length}
        </Eyebrow>
      }
    >
      <Suspense fallback={null}>
        <SessionCheck />
      </Suspense>
      <main id="main" className="py-12 sm:py-20">
        <article className="mx-auto max-w-reading">
          <header className="border-b border-line pb-10">
            <Eyebrow>
              {batchTitle(lesson.batch)} · Lesson {position} · {lesson.minutes} min
            </Eyebrow>
            <h1 className="mt-4 text-h3 sm:text-h3-large">{lesson.title}</h1>
            <p className="mt-4 text-lead text-fg-secondary">{lesson.dek}</p>
          </header>
          <div className="lesson-body text-reading text-fg">
            <LessonBody id={lesson.id} />
          </div>
        </article>
      </main>
    </Frame>
  );
}
