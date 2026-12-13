import Link from "next/link";
import { notFound } from "next/navigation";
import { allCourses, findCourse, usedBy } from "@/lib/curriculum";

export function generateStaticParams() {
  return allCourses.map((course) => ({ code: course.code }));
}

export default async function CoursePage(props: PageProps<"/courses/[code]">) {
  const { code } = await props.params;
  const course = findCourse(decodeURIComponent(code));
  if (!course) notFound();

  const needs = course.needs.map((need) => findCourse(need)).filter((c) => c !== undefined);
  const consumers = usedBy(course.code);

  return (
    <>
      <p className="eyebrow">{course.code}</p>
      <h1>{course.title}</h1>

      <section className="programme">
        <h2>Textbooks</h2>
        {course.textbooks ? (
          <ol>
            {course.textbooks.map((book, index) => (
              <li key={book}>
                {book}
                {index === 0 ? <span className="muted"> (anchor)</span> : null}
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted">Written by Claude without a textbook.</p>
        )}
      </section>

      <section className="programme">
        <h2>Needs</h2>
        {needs.length > 0 ? (
          <ul className="courses">
            {needs.map((need) => (
              <li key={need.code}>
                <span className="code">{need.code}</span>
                <Link href={`/courses/${need.code}`}>{need.title}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Nothing: this is where Axiom begins.</p>
        )}
      </section>

      <section className="programme">
        <h2>Used by</h2>
        {consumers.length > 0 ? (
          <ul className="courses">
            {consumers.map((consumer) => (
              <li key={consumer.code}>
                <span className="code">{consumer.code}</span>
                <Link href={`/courses/${consumer.code}`}>{consumer.title}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No later course needs this one directly.</p>
        )}
      </section>

      <section className="programme">
        <h2>Lessons</h2>
        <p className="muted">Not written yet.</p>
      </section>
    </>
  );
}
