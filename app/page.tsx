import Link from "next/link";
import { programmes } from "@/lib/curriculum";

export default function Home() {
  return (
    <>
      <p className="eyebrow">Curriculum</p>
      <h1>Axiom</h1>
      <p className="muted">
        Mathematics from foundations to graduate level, in six programmes and 48 courses.
      </p>
      {programmes.map((programme) => (
        <section key={programme.code} className="programme">
          <p className="eyebrow">{programme.code}</p>
          <h2>{programme.title}</h2>
          <p className="muted">{programme.summary}</p>
          <ul className="courses">
            {programme.courses.map((course) => (
              <li key={course.code}>
                <span className="code">{course.code}</span>
                <Link href={`/courses/${course.code}`}>{course.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
