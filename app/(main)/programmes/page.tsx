import type { Metadata } from "next";
import { Eyebrow, Page, PageHeader } from "@/components/ui/Frame";
import { RowList } from "@/components/ui/RowList";
import { Badge, StatusLabel } from "@/components/ui/Status";
import { allCourses, programmes, type Course } from "@/lib/curriculum";
import { writtenLessons } from "@/lib/lessons";
import { lessonSequence } from "@/lib/units";

export const metadata: Metadata = { title: "Programmes · Axiom" };

function courseState(course: Course) {
  const planned = lessonSequence(course.code).length;
  const written = writtenLessons(course.code).length;
  if (planned > 0 && written >= planned) return <StatusLabel state="complete">Written</StatusLabel>;
  if (written > 0) return <StatusLabel state="learnt">{written} lessons</StatusLabel>;
  return <StatusLabel state="planned">Planned</StatusLabel>;
}

export default function ProgrammesPage() {
  const written = allCourses.reduce((sum, c) => sum + writtenLessons(c.code).length, 0);
  const coursesWritten = allCourses.filter((c) => {
    const planned = lessonSequence(c.code).length;
    return planned > 0 && writtenLessons(c.code).length >= planned;
  }).length;

  return (
    <Page>
      <PageHeader
        flush
        eyebrow="Curriculum"
        title="Programmes"
        description="Six programmes, taken in order. Each course builds on those before it."
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge>{programmes.length} programmes</Badge>
        <Badge>{allCourses.length} courses</Badge>
        <Badge>{written} lessons written</Badge>
        {coursesWritten > 0 ? <Badge strong>{coursesWritten} courses written in full</Badge> : null}
      </div>

      {programmes.map((programme) => {
        const done = programme.courses.every((c) => {
          const planned = lessonSequence(c.code).length;
          return planned > 0 && writtenLessons(c.code).length >= planned;
        });
        return (
          <section key={programme.code} id={programme.code} aria-labelledby={`${programme.code}-title`} className="mt-12">
            <div className="flex items-center gap-4">
              <Eyebrow>
                {programme.code} · {programme.courses.length} courses
              </Eyebrow>
              {done ? <StatusLabel state="complete">Written</StatusLabel> : null}
            </div>
            <h2 id={`${programme.code}-title`} className="mt-2 text-section-title">
              {programme.title}
            </h2>
            <p className="mt-2 max-w-measure text-small text-ink-secondary">{programme.summary}</p>
            <div className="mt-6">
              <RowList
                label={`${programme.title} courses`}
                rows={programme.courses.map((course) => ({
                  key: course.code,
                  href: `/courses/${course.code}`,
                  title: course.title,
                  secondary: <span className="font-mono text-mono">{course.code}</span>,
                  status: courseState(course),
                }))}
              />
            </div>
          </section>
        );
      })}

      <section aria-labelledby="key" className="mt-12">
        <h2 id="key" className="text-section-title">
          Key
        </h2>
        <dl className="mt-6 grid max-w-reading grid-cols-[auto_1fr] gap-x-6 gap-y-3">
          <dt>
            <StatusLabel state="complete">Written</StatusLabel>
          </dt>
          <dd className="text-small text-ink-secondary">Every planned lesson of the course is written.</dd>
          <dt>
            <StatusLabel state="learnt">Lessons</StatusLabel>
          </dt>
          <dd className="text-small text-ink-secondary">Some lessons are written; the figure says how many.</dd>
          <dt>
            <StatusLabel state="planned">Planned</StatusLabel>
          </dt>
          <dd className="text-small text-ink-secondary">The course is in the plan, and its lessons are not written yet.</dd>
        </dl>
      </section>
    </Page>
  );
}
