import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Start here · Axiom" };

export default function StartPage() {
  return (
    <div className="container">
      <header className="page-header simple-header">
        <h1 className="page-title-large">Start here</h1>
      </header>

      <article className="lesson prose-page">
        <div className="flow">
          <p>
            Axiom begins at counting and ends at graduate mathematics. It assumes nothing, so the first
            lesson really is the first: what a number is, and why ten symbols are enough to write
            every one of them.
          </p>
          <p>
            The material is arranged as six programmes. The first, Foundations, is short and written
            for Axiom alone. Every later course follows three textbooks, which are named on its page,
            and keeps to their depth and rigour.
          </p>
          <h2>How a lesson works</h2>
          <p>
            Each lesson opens with a question, builds the intuition for it, and then proves what the
            intuition suggests. Definitions, theorems and proofs are stated in full. Worked examples
            follow, then exercises, with complete solutions behind a fold.
          </p>
          <p>
            Every figure can be worked by hand: press, turn or drag it and watch the mathematics
            respond.
          </p>
          <h2>How to study</h2>
          <p>
            Go slowly and steadily: about fifteen hours a week, every week. Read with paper beside
            you, try each exercise before opening its solution, and move on only when the lesson&apos;s
            ideas feel like your own.
          </p>
        </div>
      </article>

      <div className="start-cta">
        <Link href="/courses/C0.1/L0.1.1.1" className="button button-primary">
          Begin with lesson 1 <span className="chevron" aria-hidden="true">›</span>
        </Link>
      </div>
    </div>
  );
}
