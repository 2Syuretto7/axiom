import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { startPractice } from "@/app/actions/learn";
import { SessionCheck } from "@/components/auth/session-check";
import { Frame } from "@/components/layout/frame";
import { TutorDock } from "@/components/tutor/tutor-dock";
import { lessonComponents } from "@/components/lesson/mdx-components";
import { SubmitButton } from "@/components/ui/submit-button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";
import { batchTitle, compileLessonById, findLesson, lessonSequence } from "@/lib/content/lessons";
import { getCurrentLearnerId } from "@/lib/auth/session";
import { learning } from "@/lib/learn/app";
import { tutorAvailable } from "@/lib/tutor/app";
import { setShape } from "@/lib/learn/select";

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

/** The tutor, for a signed-in learner while it is available. Read per request. */
async function LessonTutor({ lessonId }: { lessonId: string }) {
  if (!(await getCurrentLearnerId())) return null;
  if (!(await tutorAvailable())) return null;
  return <TutorDock scope={{ kind: "lesson", lessonId }} />;
}

const count = (n: number) =>
  ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n] ??
  String(n);

function StartPractice({ lessonId, concepts }: { lessonId: string; concepts: number }) {
  const shape = setShape("lesson", concepts);
  const total = (shape.fluency + shape.reasoning) * concepts;
  return (
    <section className="mt-16 border-t border-line pt-10" aria-labelledby="practice-heading">
      <Eyebrow>Practice</Eyebrow>
      <h2 id="practice-heading" className="mt-3 text-h4">
        Now try it
      </h2>
      <p className="mt-3 text-body text-fg-secondary">
        {count(total).replace(/^./, (c) => c.toUpperCase())} questions:{" "}
        {count(shape.fluency * concepts)} quick and {count(shape.reasoning * concepts)} slow. Only
        your first answer to each one counts, so take the slow ones slowly.
      </p>
      <form action={startPractice} className="mt-6">
        <input type="hidden" name="lessonId" value={lessonId} />
        <SubmitButton busy="Starting">Start practice</SubmitButton>
      </form>
    </section>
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
  const open = learning().graph.lessons.some((l) => l.id === lesson.id);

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
            <Suspense fallback={null}>
              <Bridge lessonId={lesson.id} searchParams={searchParams} />
            </Suspense>
          </header>
          <div className="lesson-body text-reading text-fg">
            <LessonBody id={lesson.id} />
          </div>
          {open ? <StartPractice lessonId={lesson.id} concepts={lesson.teaches.length} /> : null}
          <Suspense fallback={null}>
            <LessonTutor lessonId={lesson.id} />
          </Suspense>
        </article>
      </main>
    </Frame>
  );
}
