import Link from "next/link";
import { Burn } from "@/components/Burn";
import { MyLessonLink } from "@/components/MyLesson";

export default function Home() {
  return (
    <section className="hero hero-full">
      <div className="hero-grid" aria-hidden="true" />
      <div className="container hero-inner">
        <p className="eyebrow follow follow-1">A personal university</p>
        <Burn text="Mathematics, from zero to research." className="display" />
        <p className="lead follow follow-2">
          A complete course in mathematics, from counting to graduate study, written as one long
          textbook.
        </p>
        <div className="button-row follow follow-3">
          <MyLessonLink className="button button-primary" withTitle />
          <Link href="/programmes" className="button button-secondary">
            Programmes
          </Link>
        </div>
      </div>
    </section>
  );
}
