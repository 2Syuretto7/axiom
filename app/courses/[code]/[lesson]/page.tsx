import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findCourse } from "@/lib/curriculum";
import { lessonExists, loadLesson, writtenLessons } from "@/lib/lessons";
import { findLesson, lessonSequence } from "@/lib/units";

export function generateStaticParams() {
  return writtenLessons("C0.1").map((lesson) => ({ code: "C0.1", lesson }));
}

export async function generateMetadata(props: PageProps<"/courses/[code]/[lesson]">): Promise<Metadata> {
  const { code, lesson } = await props.params;
  const found = findLesson(decodeURIComponent(code), lesson);
  return { title: found ? `${found.lesson.title} · Axiom` : "Axiom" };
}

function LessonLink({ course, id }: { course: string; id: string }) {
  const sequence = lessonSequence(course);
  const target = sequence.find((l) => l.id === id);
  const label = target ? `${id} ${target.title}` : id;
  return lessonExists(course, id) ? <Link href={`/courses/${course}/${id}`}>{label}</Link> : <span>{label}</span>;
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
      <header className="page-header lesson-header">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Axiom</Link>
          <span aria-hidden="true">›</span>
          <Link href={`/courses/${code}`}>
            {code} {course.title}
          </Link>
          <span aria-hidden="true">›</span>
          <span>{place.unit.title}</span>
        </nav>
        <p className="eyebrow">
          Lesson {id} · {lesson.meta.minutes} minutes
        </p>
        <h1 className="page-title">{place.lesson.title}</h1>
        <div className="meta-row">
          <span>Needs: {lesson.meta.needs.length > 0 ? lesson.meta.needs.join(", ") : "nothing"}</span>
          <span>Used by: {lesson.meta.usedBy.join(", ")}</span>
          {lesson.meta.meets.length > 0 ? <span>Meets: {lesson.meta.meets.join(", ")}</span> : null}
        </div>
      </header>

      <article className="lesson" dangerouslySetInnerHTML={{ __html: lesson.html }} />

      <nav className="lesson-nav" aria-label="Lessons">
        <div>
          <p className="eyebrow">Previous</p>
          {previous ? <LessonLink course={code} id={previous.id} /> : <span className="faint">Start of the course</span>}
        </div>
        <div>
          <p className="eyebrow">Next</p>
          {next ? <LessonLink course={code} id={next.id} /> : <span className="faint">End of the course</span>}
        </div>
      </nav>
    </div>
  );
}
