import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AssessRow, ExamStatus, QuizStatus, ReviewDue, UnitComplete, UnitsComplete } from "@/components/assess/CourseStatus";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Page, PageHeader } from "@/components/ui/Frame";
import { RowList } from "@/components/ui/RowList";
import { StatusLabel, Tag } from "@/components/ui/Status";
import { allCourses, findCourse, programmes, usedBy, type Course } from "@/lib/curriculum";
import { loadExam, loadQuiz, totalMarks } from "@/lib/assess/load";
import { lessonExists, writtenLessons } from "@/lib/lessons";
import { firstUses, loadCatalogue } from "@/lib/plan/catalogue";
import { courseNotes, lessonSequence, units } from "@/lib/units";

export function generateStaticParams() {
  return allCourses.map((course) => ({ code: course.code }));
}

export async function generateMetadata(props: PageProps<"/courses/[code]">): Promise<Metadata> {
  const { code } = await props.params;
  const course = findCourse(decodeURIComponent(code));
  return { title: course ? `${course.code} ${course.title} · Axiom` : "Axiom" };
}

function SectionLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-mono text-mono-section font-medium text-ink-faint uppercase">
      {children}
    </h2>
  );
}

function CourseList({
  courses,
  empty,
  label,
  notes,
}: {
  courses: Course[];
  empty: string;
  label: string;
  notes?: Map<string, string>;
}) {
  if (courses.length === 0) return <p className="mt-4 text-ink-secondary">{empty}</p>;
  return (
    <ul aria-label={label} className="mt-4 border-t border-hairline">
      {courses.map((c) => (
        <li key={c.code} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-hairline py-3">
          <Link href={`/courses/${c.code}`} prefetch={false} className="text-ink underline-offset-4 hover:underline">
            {c.title}
          </Link>
          <span className="font-mono text-mono text-ink-secondary">
            {notes?.get(c.code) ? `${notes.get(c.code)} · ` : ""}
            {c.code}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function CoursePage(props: PageProps<"/courses/[code]">) {
  const { code } = await props.params;
  const course = findCourse(decodeURIComponent(code));
  if (!course) notFound();

  const programme = programmes.find((p) => p.courses.includes(course))!;
  const needs = course.needs.map((need) => findCourse(need)).filter((c) => c !== undefined);
  const consumers = usedBy(course.code);
  // When each needed course is first used, so it is clear which ones can run alongside this one.
  const uses = firstUses(loadCatalogue(), course.code);
  const needNotes = new Map(
    [...uses].map(([other, unit]) => [other, unit === 1 ? "from the start" : `from unit ${unit}`]),
  );
  const sequence = lessonSequence(course.code);
  const written = writtenLessons(course.code);
  const firstWritten = sequence.find((l) => written.includes(l.id));
  const complete = sequence.length > 0 && written.length >= sequence.length;
  const quizzes = (units[course.code] ?? []).filter((u) => loadQuiz(course.code, u.id)).length;
  const exam = loadExam(course.code);

  const lead =
    course.textbooks === null
      ? "A short foundation course, written for Axiom without a textbook."
      : course.textbooks.length > 0
        ? `Follows ${course.textbooks[0]}${course.textbooks.length > 1 ? `, with exercises from ${course.textbooks.slice(1).join(" and ")}` : ""}.`
        : "No textbook has been provided for this course yet. Its lessons will follow the textbooks you provide.";

  return (
    <Page>
      <PageHeader flush eyebrow={`${programme.code} · ${programme.title}`} title={course.title} />
      <div className="mt-4">
        {complete ? (
          <StatusLabel state="complete">Written</StatusLabel>
        ) : written.length > 0 ? (
          <StatusLabel state="learnt">
            {written.length} of {sequence.length} lessons
          </StatusLabel>
        ) : (
          <StatusLabel state="planned">Planned</StatusLabel>
        )}
      </div>
      <p className="mt-5 max-w-measure text-lead text-ink-secondary">{lead}</p>
      {firstWritten ? (
        <div className="mt-8">
          <ButtonLink href={`/courses/${course.code}/${firstWritten.id}`}>Open the first lesson</ButtonLink>
        </div>
      ) : null}
      {quizzes ? <ReviewDue course={course.code} /> : null}

      <section aria-labelledby="facts" className="mt-12">
        <SectionLabel id="facts">Facts</SectionLabel>
        <dl className="mt-4 grid max-w-reading grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          <dt className="text-ink-secondary">Code</dt>
          <dd className="font-mono text-ink">{course.code}</dd>
          <dt className="text-ink-secondary">Programme</dt>
          <dd className="text-ink">
            <Link href={`/map#${programme.code}`} className="text-link underline-offset-4 hover:underline">
              {programme.code} {programme.title}
            </Link>
          </dd>
          <dt className="text-ink-secondary">Lessons written</dt>
          <dd className="font-mono text-ink">
            {written.length} of {sequence.length}
          </dd>
          {quizzes ? (
            <>
              <dt className="text-ink-secondary">Units complete</dt>
              <dd className="font-mono text-ink">
                <UnitsComplete course={course.code} total={units[course.code]?.length ?? 0} />
              </dd>
            </>
          ) : null}
          <dt className="text-ink-secondary">Prerequisites</dt>
          <dd className="font-mono text-ink">{course.needs.length}</dd>
        </dl>
      </section>

      {course.textbooks && course.textbooks.length > 0 ? (
        <section aria-labelledby="textbooks" className="mt-12">
          <SectionLabel id="textbooks">Textbooks</SectionLabel>
          <div className="table-wrap mt-4 max-w-reading" role="region" aria-label="Textbooks" tabIndex={0}>
            <table className="data-table">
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
                    <td className="font-mono">{String(index + 1).padStart(2, "0")}</td>
                    <td>{book}</td>
                    <td>{index === 0 ? <Tag>Anchor</Tag> : <span className="text-ink-secondary">Exercises</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {courseNotes[course.code] ? (
            <p className="mt-4 max-w-measure text-small text-ink-secondary">{courseNotes[course.code]}</p>
          ) : null}
        </section>
      ) : null}

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="needs">
          <SectionLabel id="needs">Needs</SectionLabel>
          <CourseList courses={needs} notes={needNotes} label="Courses this one needs" empty="Nothing. This is where Axiom begins." />
          {needs.length ? (
            <p className="mt-4 max-w-measure text-small text-ink-secondary">
              Each lesson opens once the lessons it builds on are done, so this course can run alongside the courses it
              needs later.
            </p>
          ) : null}
        </section>
        <section aria-labelledby="used-by">
          <SectionLabel id="used-by">Used by</SectionLabel>
          <CourseList courses={consumers} label="Courses that use this one" empty="No later course needs this one directly." />
        </section>
      </div>

      <section aria-labelledby="lessons" className="mt-12">
        <SectionLabel id="lessons">Lessons</SectionLabel>
        {units[course.code] ? (
          units[course.code].map((unit) => (
            <section key={unit.id} aria-labelledby={unit.id} className="mt-8 first-of-type:mt-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <Eyebrow>
                  {unit.id} · {unit.lessons.length} lessons
                </Eyebrow>
                <UnitComplete course={course.code} unit={unit.id} />
              </div>
              <h3 id={unit.id} className="mt-2 text-section-title">
                {unit.title}
              </h3>
              <div className="mt-6">
                <RowList
                  label={unit.title}
                  rows={unit.lessons.map((lesson) => {
                    const ready = lessonExists(course.code, lesson.id);
                    return {
                      key: lesson.id,
                      href: ready ? `/courses/${course.code}/${lesson.id}` : undefined,
                      title: lesson.title,
                      secondary: <span className="font-mono text-mono">{lesson.id}</span>,
                      status: ready ? (
                        <StatusLabel state="learnt">Written</StatusLabel>
                      ) : (
                        <StatusLabel state="planned">Planned</StatusLabel>
                      ),
                    };
                  })}
                />
                {loadQuiz(course.code, unit.id) ? (
                  <AssessRow
                    href={`/courses/${course.code}/quiz/${unit.id}`}
                    label="QZ"
                    title="Unit quiz"
                    secondary={`${loadQuiz(course.code, unit.id)!.questions.length} questions`}
                    status={<QuizStatus course={course.code} unit={unit.id} />}
                  />
                ) : null}
              </div>
            </section>
          ))
        ) : (
          <p className="mt-4 max-w-measure text-ink-secondary">
            No lessons yet. They will appear here as each unit is laid out.
          </p>
        )}
      </section>

      {exam ? (
        <section aria-labelledby="exam" className="mt-12">
          <SectionLabel id="exam">Exam</SectionLabel>
          <p className="mt-4 max-w-measure text-ink-secondary">
            A timed paper on the whole course, set like a university final. Its solutions stay hidden until you hand it in.
          </p>
          <div className="mt-6 border-t border-hairline">
            <AssessRow
              href={`/courses/${course.code}/exam`}
              label="EX"
              title={exam.title}
              secondary={`${exam.minutes ?? 180} min · ${totalMarks(exam)} marks`}
              status={<ExamStatus course={course.code} />}
            />
          </div>
        </section>
      ) : null}
    </Page>
  );
}
