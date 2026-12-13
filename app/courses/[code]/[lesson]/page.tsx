import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { visualisations } from "@/components/viz";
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
  const label = (
    <>
      <span className="lesson-code">{id}</span> {target?.title}
    </>
  );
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
      <header className="lesson-header">
        <Link href={`/courses/${code}`} className="eyebrow">
          {code} · {course.title}
        </Link>
        <h1 className="lesson-title">{place.lesson.title}</h1>
        <p className="lesson-facts">
          Lesson {position + 1} of {sequence.length} · {lesson.meta.minutes} minutes
        </p>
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

      <section className="connections" aria-labelledby="connections-title">
        <h2 id="connections-title" className="eyebrow">
          Where this lesson sits
        </h2>
        <dl>
          <div>
            <dt>Builds on</dt>
            <dd>
              {lesson.meta.needs.length > 0
                ? lesson.meta.needs.map((n) => <LessonLink key={n} course={code} id={n} />)
                : <span className="faint">Nothing: this is where Axiom begins.</span>}
            </dd>
          </div>
          <div>
            <dt>Leads to</dt>
            <dd>
              {lesson.meta.usedBy.map((n) => (
                <LessonLink key={n} course={code} id={n} />
              ))}
            </dd>
          </div>
          {lesson.meta.meets.length > 0 ? (
            <div>
              <dt>Returns in</dt>
              <dd>
                {lesson.meta.meets.map((m) => {
                  const target = m.split(" ")[0];
                  return (
                    <Link key={m} href={`/courses/${target}`}>
                      {m}
                    </Link>
                  );
                })}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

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
