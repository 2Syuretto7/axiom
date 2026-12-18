import "server-only";
import { findQuestion, loadExam, publicQuestion, questionKey, renderIntro, totalMarks, type PublicQuestion, type QuestionKey } from "./load";
import { isAnswered, isRight, type Response } from "./mark";
import { closeExam, loadAnswers, loadAttempt, type AnswerStatus, type Attempt } from "./store";
import { renderMarkdown } from "@/lib/tutor/render";

// An exam's life: started with a deadline, saved answer by answer, closed by the learner or by
// the clock, marked (instantly where it can be, by the examiner where it is written), and only
// then shown with its solutions.

/** A minute's grace after the deadline, for a submission already on its way. */
export const GRACE_MS = 60_000;

export function examSummary(course: string) {
  const exam = loadExam(course);
  if (!exam) return null;
  return {
    title: exam.title,
    minutes: exam.minutes ?? 180,
    marks: totalMarks(exam),
    pass: exam.pass,
    questions: exam.questions.length,
    written: exam.questions.filter((q) => q.type === "written").length,
    intro: renderIntro(exam),
  };
}

/** The instant marks of a closing exam; written answers wait for the examiner. */
export function instantMarks(questionIds: string[], responses: Map<string, Response | null>) {
  return questionIds.map((id) => {
    const q = findQuestion(id)?.question;
    const r = responses.get(id) ?? undefined;
    if (!q) return { questionId: id, marks: 0, status: "marked" as AnswerStatus };
    if (q.type === "written") {
      return isAnswered(q, r)
        ? { questionId: id, marks: null, status: "pending" as AnswerStatus }
        : { questionId: id, marks: 0, status: "marked" as AnswerStatus };
    }
    return { questionId: id, marks: isRight(q, r) ? q.marks : 0, status: "marked" as AnswerStatus };
  });
}

export const isOverdue = (a: Attempt, now = Date.now()) =>
  a.submittedAt === null && a.deadlineAt !== null && now > new Date(a.deadlineAt).getTime() + GRACE_MS;

/** Closes the exam with whatever answers were saved. */
export async function close(attempt: Attempt): Promise<void> {
  const exam = loadExam(attempt.course ?? "");
  const answers = await loadAnswers(attempt.id);
  const responses = new Map(answers.map((a) => [a.questionId, a.response]));
  await closeExam(attempt.id, instantMarks(attempt.questionIds, responses), exam?.pass ?? Infinity);
}

/** The attempt, closed first if its time ran out while nobody was looking. */
export async function freshAttempt(id: string): Promise<Attempt | null> {
  const attempt = await loadAttempt(id);
  if (attempt && attempt.kind === "exam" && isOverdue(attempt)) {
    await close(attempt);
    return loadAttempt(id);
  }
  return attempt;
}

export type ExamAnswerView = {
  question: PublicQuestion;
  response: Response | null;
  status: AnswerStatus;
  marks: number | null;
  feedback: string;
  reading: string;
  right: boolean | null;
  key: QuestionKey | null;
};

export type ExamView = {
  id: string;
  course: string;
  title: string;
  startedAt: string;
  deadlineAt: string;
  submittedAt: string | null;
  score: number | null;
  maxScore: number;
  pass: number;
  passed: boolean | null;
  answers: ExamAnswerView[];
};

/** What the browser sees: keys and feedback only once the exam is closed. */
export async function examView(attempt: Attempt): Promise<ExamView | null> {
  const exam = loadExam(attempt.course ?? "");
  if (!exam || attempt.kind !== "exam") return null;
  const stored = new Map((await loadAnswers(attempt.id)).map((a) => [a.questionId, a]));
  const closed = attempt.submittedAt !== null;
  const answers = attempt.questionIds.flatMap((id) => {
    const found = findQuestion(id);
    if (!found) return [];
    const s = stored.get(id);
    const q = found.question;
    return [
      {
        question: publicQuestion(found.course, found.assessment, q),
        response: s?.response ?? null,
        status: s?.status ?? "open",
        marks: closed ? (s?.marks ?? null) : null,
        feedback: closed && s?.feedback ? renderMarkdown(s.feedback) : "",
        reading: closed && s?.reading ? renderMarkdown(s.reading) : "",
        right: closed && q.type !== "written" ? isRight(q, s?.response ?? undefined) : null,
        key: closed ? questionKey(q) : null,
      },
    ];
  });
  return {
    id: attempt.id,
    course: attempt.course ?? "",
    title: exam.title,
    startedAt: attempt.startedAt,
    deadlineAt: attempt.deadlineAt ?? attempt.startedAt,
    submittedAt: attempt.submittedAt,
    score: attempt.score,
    maxScore: attempt.maxScore ?? totalMarks(exam),
    pass: exam.pass,
    passed: attempt.passed,
    answers,
  };
}
