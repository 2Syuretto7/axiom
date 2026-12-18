import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RememberLesson } from "@/components/MyLesson";
import { FinishLesson } from "@/components/plan/FinishLesson";
import { TutorHost } from "@/components/tutor/TutorHost";
import { visualisations } from "@/components/viz";
import { ArrowLink } from "@/components/ui/Button";
import { Eyebrow, Frame } from "@/components/ui/Frame";
import { findCourse } from "@/lib/curriculum";
import { lessonExists, loadLesson, writtenLessons } from "@/lib/lessons";
import { loadExam, loadQuiz } from "@/lib/assess/load";
import { loadTutorLesson } from "@/lib/tutor/lesson";
import { findLesson, lessonSequence, units } from "@/lib/units";

export function generateStaticParams() {
  return Object.keys(units).flatMap((code) => writtenLessons(code).map((lesson) => ({ code, lesson })));
}

export async function generateMetadata(props: PageProps<"/courses/[code]/[lesson]">): Promise<Metadata> {
  const { code, lesson } = await props.params;
  const found = findLesson(decodeURIComponent(code), lesson);
  return { title: found ? `${found.lesson.title} · Axiom` : "Axiom" };
}

export default async function LessonPage(props: PageProps<"/courses/[code]/[lesson]">) {
  const { code: raw, lesson: id } = await props.params;
  const code = decodeURIComponent(raw);
  const course = findCourse(code);
  const place = findLesson(code, id);
  const lesson = await loadLesson(code, id);
  if (!course || !place || !lesson) notFound();

  const sequence = lessonSequence(code);
  const position = sequence.findIndex((l) => l.id === id);
  const previous = sequence[position - 1];
  const next = sequence[position + 1];
  const endsUnit = place.index === place.unit.lessons.length - 1;
  const quiz = endsUnit && loadQuiz(code, place.unit.id) ? place.unit : null;
  const exam = !next && loadExam(code);

  return (
    <Frame className="flex-1 pt-12 pb-20 sm:pt-20">
      <RememberLesson href={`/courses/${code}/${id}`} title={place.lesson.title} />
      <TutorHost
        lessonId={`${code}/${id}`}
        questions={loadTutorLesson(`${code}/${id}`)?.questions.map((q) => q.number) ?? []}
      />
      <article className="lesson-page max-w-[760px]">
        <header className="border-b border-hairline pb-10">
          <Eyebrow>
            {code} · Lesson {position + 1} of {sequence.length} · {lesson.meta.minutes} min
          </Eyebrow>
          <h1 className="mt-4 text-h3 sm:text-h3-lg">{place.lesson.title}</h1>
          <p className="mt-4 text-lead text-ink-secondary">
            {place.unit.title}, in{" "}
            <Link href={`/courses/${code}`} className="text-link underline underline-offset-4">
              {course.title}
            </Link>
            .
          </p>
          {lesson.meta.sources ? (
            <p className="mt-6 text-small text-ink-faint">Follows {lesson.meta.sources}.</p>
          ) : null}
        </header>

        <div className="reading-body lesson-body mt-5">
          {lesson.parts.map((part, i) => {
            if (part.kind === "html") {
              return <div key={i} className="reading-body" dangerouslySetInnerHTML={{ __html: part.html }} />;
            }
            const Viz = visualisations[part.name];
            return Viz ? <Viz key={`viz-${i}`} {...part.props} /> : null;
          })}
        </div>

        <nav aria-label="Lessons" className="mt-14 border-t border-hairline pt-10">
          <FinishLesson lesson={id} />
          {quiz ? (
            <div className="mb-10">
              <Eyebrow>End of the unit</Eyebrow>
              <p className="mt-3 text-lead">
                <ArrowLink href={`/courses/${code}/quiz/${quiz.id}`}>Unit quiz: {quiz.title}</ArrowLink>
              </p>
              <p className="mt-2 text-small text-ink-faint">Pass it to complete the unit.</p>
            </div>
          ) : null}
          {exam ? (
            <div className="mb-10">
              <Eyebrow>End of the course</Eyebrow>
              <p className="mt-3 text-lead">
                <ArrowLink href={`/courses/${code}/exam`}>The course exam</ArrowLink>
              </p>
            </div>
          ) : null}
          {next ? (
            <>
              <Eyebrow>Next lesson</Eyebrow>
              <p className="mt-3 text-lead">
                {lessonExists(code, next.id) ? (
                  <ArrowLink href={`/courses/${code}/${next.id}`}>{next.title}</ArrowLink>
                ) : (
                  <span className="text-ink-secondary">{next.title}, being written</span>
                )}
              </p>
            </>
          ) : !exam ? (
            <>
              <Eyebrow>End of the course</Eyebrow>
              <p className="mt-3 text-lead text-ink-secondary">This is the last lesson of {course.title}.</p>
            </>
          ) : null}
          <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-small">
            {previous && lessonExists(code, previous.id) ? (
              <Link
                href={`/courses/${code}/${previous.id}`}
                className="text-ink-faint underline-offset-4 hover:text-ink-secondary hover:underline"
              >
                Previous: {previous.title}
              </Link>
            ) : null}
            <Link
              href={`/courses/${code}`}
              className="text-ink-faint underline-offset-4 hover:text-ink-secondary hover:underline"
            >
              All lessons of {code}
            </Link>
          </p>
        </nav>
      </article>
    </Frame>
  );
}
