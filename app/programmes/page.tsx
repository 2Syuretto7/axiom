import type { Metadata } from "next";
import Link from "next/link";
import { programmes } from "@/lib/curriculum";

export const metadata: Metadata = { title: "Programmes · Axiom" };

export default function ProgrammesPage() {
  return (
    <div className="container">
      <header className="page-header simple-header">
        <h1 className="page-title-large">Programmes</h1>
        <p className="lead">Six programmes, taken in order. Each course builds on those before it.</p>
      </header>

      <div className="contents">
        {programmes.map((programme) => (
          <section key={programme.code} id={programme.code} aria-labelledby={`${programme.code}-title`}>
            <h2 id={`${programme.code}-title`} className="contents-title">
              <span className="contents-code">{programme.code}</span>
              {programme.title}
            </h2>
            <ol className="contents-list">
              {programme.courses.map((course) => (
                <li key={course.code}>
                  <span className="contents-code">{course.code}</span>
                  <Link href={`/courses/${course.code}`}>{course.title}</Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
