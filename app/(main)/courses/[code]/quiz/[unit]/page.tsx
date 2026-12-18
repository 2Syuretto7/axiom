import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QuizRunner } from "@/components/assess/QuizRunner";
import { Page, PageHeader } from "@/components/ui/Frame";
import { loadExam, loadQuiz, publicQuestion, writtenAssessments } from "@/lib/assess/load";
import { findCourse } from "@/lib/curriculum";
import { lessonExists } from "@/lib/lessons";
import { units } from "@/lib/units";

export function generateStaticParams() {
  return writtenAssessments()
    .filter(([, id]) => id !== "exam")
    .map(([code, unit]) => ({ code, unit }));
}

export async function generateMetadata(props: PageProps<"/courses/[code]/quiz/[unit]">): Promise<Metadata> {
  const { code, unit } = await props.params;
  const found = units[decodeURIComponent(code)]?.find((u) => u.id === unit);
  return { title: found ? `Unit quiz: ${found.title} · Axiom` : "Axiom" };
}

export default async function QuizPage(props: PageProps<"/courses/[code]/quiz/[unit]">) {
  const { code: raw, unit: unitId } = await props.params;
  const code = decodeURIComponent(raw);
  const course = findCourse(code);
  const courseUnits = units[code] ?? [];
  const index = courseUnits.findIndex((u) => u.id === unitId);
  const quiz = loadQuiz(code, unitId);
  if (!course || index < 0 || !quiz) notFound();
  const unit = courseUnits[index];

  const nextUnit = courseUnits[index + 1];
  const nextLesson = nextUnit?.lessons.find((l) => lessonExists(code, l.id));
  const next = nextLesson
    ? { href: `/courses/${code}/${nextLesson.id}`, title: `Next unit: ${nextUnit.title}` }
    : !nextUnit && loadExam(code)
      ? { href: `/courses/${code}/exam`, title: `The course exam` }
      : null;

  return (
    <Page>
      <div className="max-w-[760px]">
        <PageHeader
          eyebrow={`${code} · ${unit.id} · Unit quiz`}
          title={unit.title}
          description={
            <>
              {quiz.questions.length} fresh questions on{" "}
              <Link href={`/courses/${code}#${unit.id}`} className="text-link underline-offset-4 hover:underline">
                this unit
              </Link>
              , marked as soon as you hand them in. Get {quiz.pass} right to pass and complete the unit. Take it as often as you like;
              your best result stands.
            </>
          }
        />
        <QuizRunner
          course={code}
          unit={unit.id}
          pass={quiz.pass}
          next={next}
          questions={quiz.questions.map((q) => publicQuestion(code, unit.id, q))}
        />
      </div>
    </Page>
  );
}
