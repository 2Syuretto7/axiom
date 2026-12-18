import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamRunner } from "@/components/assess/ExamRunner";
import { Page, PageHeader } from "@/components/ui/Frame";
import { loadExam, writtenAssessments } from "@/lib/assess/load";
import { findCourse } from "@/lib/curriculum";

export function generateStaticParams() {
  return writtenAssessments()
    .filter(([, id]) => id === "exam")
    .map(([code]) => ({ code }));
}

export async function generateMetadata(props: PageProps<"/courses/[code]/exam">): Promise<Metadata> {
  const { code } = await props.params;
  const course = findCourse(decodeURIComponent(code));
  return { title: course ? `Exam: ${course.title} · Axiom` : "Axiom" };
}

export default async function ExamPage(props: PageProps<"/courses/[code]/exam">) {
  const { code: raw } = await props.params;
  const code = decodeURIComponent(raw);
  const course = findCourse(code);
  const exam = loadExam(code);
  if (!course || !exam) notFound();
  return (
    <Page>
      <div className="max-w-[760px]">
        <PageHeader eyebrow={`${code} · Course exam`} title={exam.title} />
        <ExamRunner course={code} />
      </div>
    </Page>
  );
}
