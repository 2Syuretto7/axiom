import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { renderMarkdown } from "@/lib/tutor/render";
import { units } from "@/lib/units";
import { parseAssessment, type Assessment, type Question, type QuestionType } from "./parse";

// Assessments live beside the lessons: content/assessments/<course>/<unit>.md is a unit's quiz
// and content/assessments/<course>/exam.md the course's exam. A question's id is
// "<course>/<unit or exam>/<number>", for example "C1.1/U1.1.2/4".

const root = path.join(process.cwd(), "content", "assessments");

export const EXAM = "exam";

const cache = new Map<string, Assessment | null>();

export function loadAssessment(course: string, id: string): Assessment | null {
  const key = `${course}/${id}`;
  if (cache.has(key) && process.env.NODE_ENV === "production") return cache.get(key)!;
  if (!/^C\d+\.\d+$/.test(course) || !/^(U\d+\.\d+\.\d+|exam)$/.test(id)) return null;
  const file = path.join(root, course, `${id}.md`);
  if (!fs.existsSync(file)) {
    cache.set(key, null);
    return null;
  }
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const assessment = parseAssessment(data, content, `${course}/${id}`);
  cache.set(key, assessment);
  return assessment;
}

export const loadQuiz = (course: string, unit: string) =>
  units[course]?.some((u) => u.id === unit) ? loadAssessment(course, unit) : null;
export const loadExam = (course: string) => loadAssessment(course, EXAM);

/** Every assessment that is written, as [course, id]. */
export function writtenAssessments(): [string, string][] {
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root)
    .filter((c) => fs.statSync(path.join(root, c)).isDirectory())
    .flatMap((c) =>
      fs
        .readdirSync(path.join(root, c))
        .filter((f) => f.endsWith(".md"))
        .map((f) => [c, f.replace(/\.md$/, "")] as [string, string]),
    );
}

export const questionId = (course: string, assessment: string, n: string) => `${course}/${assessment}/${n}`;

export function findQuestion(id: string): { course: string; assessment: string; question: Question } | null {
  const m = /^(C\d+\.\d+)\/(U\d+\.\d+\.\d+|exam)\/(\d+[a-z]?)$/.exec(id);
  if (!m) return null;
  const a = loadAssessment(m[1], m[2]);
  const question = a?.questions.find((q) => q.n === m[3]);
  return question ? { course: m[1], assessment: m[2], question } : null;
}

/** What the browser may see before a question is marked: never its answer. */
export type PublicQuestion = {
  id: string;
  n: string;
  type: QuestionType;
  marks: number;
  html: string;
  options: string[];
};

/** What the browser sees once a question is marked. */
export type QuestionKey = {
  right: number[];
  answers: string[];
  why: string;
  scheme: string;
};

const md = (s: string) => renderMarkdown(s);
/** An option is one line: its paragraph is unwrapped so it sits beside its control. */
const inline = (s: string) => md(s).replace(/^<p>([\s\S]*)<\/p>\s*$/, "$1");

export function publicQuestion(course: string, assessment: string, q: Question): PublicQuestion {
  return {
    id: questionId(course, assessment, q.n),
    n: q.n,
    type: q.type,
    marks: q.marks,
    html: md(q.prompt),
    options: q.options.map(inline),
  };
}

/** An accepted answer as the learner should see it: a set in braces, anything with TeX as maths. */
function showAnswer(type: QuestionType, raw: string): string {
  const a = raw.trim().replace(/^\$|\$$/g, "");
  if (type === "set") {
    const inner = a.replace(/^\\?\{([\s\S]*)\\?\}$/, "$1").trim();
    return inline(inner && !/^(\\emptyset|\\varnothing|∅)$/.test(inner) ? `$\\{${inner}\\}$` : "$\\varnothing$");
  }
  return /[\\^_{}=<>]/.test(a) ? inline(`$${a}$`) : inline(a);
}

export function questionKey(q: Question): QuestionKey {
  const shown = q.type === "number" || q.type === "set" || q.type === "text" ? q.answers.map((a) => showAnswer(q.type, a)) : [];
  return { right: q.right, answers: shown, why: md(q.why), scheme: q.type === "written" ? md(q.scheme) : "" };
}

export const renderIntro = (a: Assessment) => (a.intro ? md(a.intro) : "");

export const totalMarks = (a: Assessment) => a.questions.reduce((sum, q) => sum + q.marks, 0);
