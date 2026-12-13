import Link from "next/link";
import { Burn } from "@/components/Burn";
import { programmes } from "@/lib/curriculum";

export default function Home() {
  const courseCount = programmes.reduce((n, p) => n + p.courses.length, 0);

  return (
    <>
      <section className="hero">
        <div className="hero-grid" aria-hidden="true" />
        <div className="container hero-inner">
          <p className="eyebrow follow follow-1">A personal university</p>
          <Burn text="Mathematics, from zero to research." className="display" />
          <p className="lead follow follow-2">
            Six programmes and {courseCount} courses, from arithmetic to graduate specialisation.
            Every course after the foundations follows three textbooks, with full proofs and graded
            exercises.
          </p>
          <div className="button-row follow follow-3">
            <Link href="/courses/C0.1" className="button button-primary">
              Start with C0.1 <span className="chevron" aria-hidden="true">›</span>
            </Link>
            <Link href="#programmes" className="button button-secondary">
              See every course
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="arc">
        <div className="container">
          <p id="arc" className="eyebrow" style={{ marginBottom: 24 }}>
            The long arc
          </p>
          <ol className="steps" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {programmes.map((programme) => (
              <li key={programme.code} className="step">
                <span className="eyebrow">{programme.code}</span>
                <a href={`#${programme.code}`} className="section-title">
                  {programme.title}
                </a>
                <span className="small faint">{programme.courses.length} courses</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div id="programmes">
        {programmes.map((programme) => (
          <section
            key={programme.code}
            id={programme.code}
            className="section"
            aria-labelledby={`${programme.code}-title`}
          >
            <div className="container">
              <div className="programme-head">
                <div style={{ display: "grid", gap: 12 }}>
                  <p className="eyebrow">Programme {programme.code}</p>
                  <h2 id={`${programme.code}-title`} className="h2">
                    {programme.title}
                  </h2>
                </div>
                <p className="faint">{programme.summary}</p>
              </div>
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Code</th>
                    <th scope="col">Course</th>
                    <th scope="col">Anchor textbook</th>
                    <th scope="col">Needs</th>
                  </tr>
                </thead>
                <tbody>
                  {programme.courses.map((course) => (
                    <tr key={course.code}>
                      <td className="code-cell" data-label="Code">
                        {course.code}
                      </td>
                      <td data-label="Course">
                        <Link href={`/courses/${course.code}`}>{course.title}</Link>
                      </td>
                      <td data-label="Anchor">
                        {course.textbooks ? course.textbooks[0] : "Written by Claude"}
                      </td>
                      <td className="mono" data-label="Needs">
                        {course.needs.length > 0 ? course.needs.join(", ") : "None"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
