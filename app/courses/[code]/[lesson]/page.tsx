import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RememberLesson } from "@/components/MyLesson";
import { visualisations } from "@/components/viz";
import { findCourse } from "@/lib/curriculum";
import { lessonExists, loadLesson, writtenLessons } from "@/lib/lessons";
import { findLesson, lessonSequence, units } from "@/lib/units";

export function generateStaticParams() {
  return Object.keys(units).flatMap((code) => writtenLessons(code).map((lesson) => ({ code, lesson })));
}

export async function generateMetadata(props: PageProps<"/courses/[code]/[lesson]">): Promise<Metadata> {
  const { code, lesson } = await props.params;
  const found = findLesson(decodeURIComponent(code), lesson);
  return { title: found ? `${found.lesson.title} · Axiom` : "Axiom" };
}

function LessonLink({ course, id }: { course: string; id: string }) {
  const sequence = lessonSequence(course);
  const target = sequence.find((l) => l.id === id);
  const label = target?.title ?? id;
  return lessonExists(course, id) ? (
    <Link href={`/courses/${course}/${id}`}>{label}</Link>
  ) : (
    <span className="faint">{label} (being written)</span>
  );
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

  return (
    <div className="container">
      <RememberLesson href={`/courses/${code}/${id}`} title={place.lesson.title} />
      <header className="lesson-header">
        <Link href={`/courses/${code}`} className="eyebrow">
          {code} · {course.title}
        </Link>
        <h1 className="lesson-title">{place.lesson.title}</h1>
        <p className="lesson-facts">
          Lesson {position + 1} of {sequence.length} · {lesson.meta.minutes} minutes
        </p>
        {lesson.meta.sources ? <p className="lesson-facts">{lesson.meta.sources}</p> : null}
      </header>

      <article className="lesson">
        {lesson.parts.map((part, i) => {
          if (part.kind === "html") {
            return <div key={i} className="flow" dangerouslySetInnerHTML={{ __html: part.html }} />;
          }
          const Viz = visualisations[part.name];
          return Viz ? <Viz key={`viz-${i}`} {...part.props} /> : null;
        })}
      </article>

      <nav className="lesson-nav" aria-label="Lessons">
        {previous ? (
          <div>
            <p className="eyebrow">Previous lesson</p>
            <LessonLink course={code} id={previous.id} />
          </div>
        ) : (
          <div />
        )}
        {next ? (
          <div>
            <p className="eyebrow">Next lesson</p>
            <LessonLink course={code} id={next.id} />
          </div>
        ) : null}
      </nav>
    </div>
  );
}
