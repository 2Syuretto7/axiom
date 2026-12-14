import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Status } from "@/components/Status";
import { allCourses, findCourse, programmes, usedBy } from "@/lib/curriculum";
import { lessonExists } from "@/lib/lessons";
import { courseNotes, units } from "@/lib/units";

export function generateStaticParams() {
  return allCourses.map((course) => ({ code: course.code }));
}

export async function generateMetadata(props: PageProps<"/courses/[code]">): Promise<Metadata> {
  const { code } = await props.params;
  const course = findCourse(decodeURIComponent(code));
  return { title: course ? `${course.code} ${course.title} · Axiom` : "Axiom" };
}

export default async function CoursePage(props: PageProps<"/courses/[code]">) {
  const { code } = await props.params;
  const course = findCourse(decodeURIComponent(code));
  if (!course) notFound();

  const programme = programmes.find((p) => p.courses.includes(course))!;
  const needs = course.needs.map((need) => findCourse(need)).filter((c) => c !== undefined);
  const consumers = usedBy(course.code);

  return (
    <div className="container">
      <header className="page-header">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Axiom</Link>
          <span aria-hidden="true">›</span>
          <Link href={`/programmes#${programme.code}`}>
            {programme.code} {programme.title}
          </Link>
        </nav>
        <p className="eyebrow">Course {course.code}</p>
        <div className="title-row">
          <h1 className="page-title">{course.title}</h1>
          <span className="badge">{programme.code}</span>
          {course.textbooks ? null : <span className="badge badge-accent">Written by Claude</span>}
        </div>
        <div className="meta-row">
          <Status kind="idle" label="Not started" />
          <span>
            {course.needs.length} {course.needs.length === 1 ? "prerequisite" : "prerequisites"}
          </span>
          <span>Used by {consumers.length} later {consumers.length === 1 ? "course" : "courses"}</span>
        </div>
      </header>

      <section className="section" aria-labelledby="textbooks">
        <h2 id="textbooks" className="section-title">
          Textbooks
        </h2>
        {course.textbooks && course.textbooks.length > 0 ? (
          <table className="table" style={{ marginTop: 16 }}>
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Textbook</th>
                <th scope="col">Role</th>
              </tr>
            </thead>
            <tbody>
              {course.textbooks.map((book, index) => (
                <tr key={book}>
                  <td className="code-cell" data-label="No.">
                    {index + 1}
                  </td>
                  <td data-label="Textbook">{book}</td>
                  <td data-label="Role">
                    {index === 0 ? (
                      <span className="tag">Anchor</span>
                    ) : (
                      <span className="faint">Exercises</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
        {course.textbooks && courseNotes[course.code] ? (
          <p className="faint" style={{ marginTop: 16 }}>
            {courseNotes[course.code]}
          </p>
        ) : null}
        {course.textbooks ? null : (
          <p className="faint" style={{ marginTop: 16 }}>
            This foundation course is short, and written by Claude without a textbook.
          </p>
        )}
        {course.textbooks && course.textbooks.length === 0 ? (
          <p className="faint" style={{ marginTop: 16 }}>
            No textbook has been provided for this course yet. Its lessons will follow the textbooks
            you provide.
          </p>
        ) : null}
      </section>

      <section className="section split" aria-label="Connections">
        <div>
          <h2 className="section-title">Needs</h2>
          {needs.length > 0 ? (
            <ul className="link-list">
              {needs.map((need) => (
                <li key={need.code}>
                  <span className="mono">{need.code}</span>
                  <Link href={`/courses/${need.code}`}>{need.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Nothing. This is where Axiom begins.</p>
          )}
        </div>
        <div>
          <h2 className="section-title">Used by</h2>
          {consumers.length > 0 ? (
            <ul className="link-list">
              {consumers.map((consumer) => (
                <li key={consumer.code}>
                  <span className="mono">{consumer.code}</span>
                  <Link href={`/courses/${consumer.code}`}>{consumer.title}</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">No later course needs this one directly.</p>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="lessons">
        <h2 id="lessons" className="section-title">
          Lessons
        </h2>
        {units[course.code] ? (
          units[course.code].map((unit) => (
            <div key={unit.id} className="unit">
              <p className="eyebrow">{unit.id}</p>
              <h3 className="unit-title">{unit.title}</h3>
              <ul className="link-list">
                {unit.lessons.map((lesson) => {
                  const written = lessonExists(course.code, lesson.id);
                  return (
                    <li key={lesson.id}>
                      <span className="mono">{lesson.id}</span>
                      {written ? (
                        <Link href={`/courses/${course.code}/${lesson.id}`}>{lesson.title}</Link>
                      ) : (
                        <span className="faint">{lesson.title}</span>
                      )}
                      <span className="lesson-state">
                        {written ? <Status kind="live" label="Written" /> : <Status kind="idle" label="Planned" />}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        ) : (
          <p className="empty">No lessons written yet.</p>
        )}
      </section>
    </div>
  );
}
