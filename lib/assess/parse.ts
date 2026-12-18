// Assessments are written in Markdown, like lessons. One file is one unit quiz or one course exam:
//
//   ---
//   title: Sentential logic
//   pass: 8            # a quiz: questions right to pass; an exam: marks to pass
//   minutes: 180       # an exam only
//   ---
//
//   ## 1 · choice                    (choice, multi, number, set, text or written)
//   ## 7 · written · 12 marks        (marks default to 1)
//
//   The question, in Markdown with $…$ maths.
//
//   - [ ] a wrong option             (choice and multi: one option per line, [x] marks a right one)
//   - [x] a right option
//
//   Answer: 3/4                      (number; "Answer: 0.5 ± 0.01" gives a tolerance)
//   Answer: {1, 2, 3}                (set: the order and repeats of elements do not matter)
//   Answer: yes | true               (text: any one of these, ignoring case and spaces)
//
//   ### Why                          (the worked answer, shown once the question is marked)
//   ### Mark scheme                  (written: how its marks are earned, for the examiner)
//
// This file reads that format and nothing else; it has no file system and no model.

export type QuestionType = "choice" | "multi" | "number" | "set" | "text" | "written";

export type Question = {
  /** The number within its assessment, as written ("1", "2", ...). */
  n: string;
  type: QuestionType;
  marks: number;
  /** The question itself, in Markdown. */
  prompt: string;
  /** choice and multi. */
  options: string[];
  /** choice and multi: the indices of the right options. */
  right: number[];
  /** number, set and text: what is accepted. */
  answers: string[];
  /** number: how far from the answer still counts. */
  tolerance: number;
  /** The worked answer, in Markdown. */
  why: string;
  /** written: how the marks are earned. */
  scheme: string;
};

export type Assessment = {
  title: string;
  /** A quiz: questions right to pass. An exam: marks to pass. */
  pass: number;
  /** An exam's time, in minutes. */
  minutes: number | null;
  /** An optional introduction (an exam's rubric), in Markdown. */
  intro: string;
  questions: Question[];
};

const TYPES: QuestionType[] = ["choice", "multi", "number", "set", "text", "written"];

export class AssessmentError extends Error {
  name = "AssessmentError";
}

function sections(body: string): { head: string; text: string }[] {
  const out: { head: string; text: string }[] = [];
  const parts = body.split(/^### +/m);
  out.push({ head: "", text: parts[0] });
  for (const part of parts.slice(1)) {
    const nl = part.indexOf("\n");
    out.push({ head: (nl < 0 ? part : part.slice(0, nl)).trim().toLowerCase(), text: nl < 0 ? "" : part.slice(nl + 1) });
  }
  return out;
}

function parseQuestion(head: string, body: string, where: string): Question {
  const bits = head.split("·").map((b) => b.trim());
  const n = bits[0];
  const type = bits[1] as QuestionType;
  if (!/^\d+[a-z]?$/.test(n)) throw new AssessmentError(`${where}: "## ${head}" should start with a question number`);
  if (!TYPES.includes(type)) throw new AssessmentError(`${where}, question ${n}: unknown type "${bits[1]}"`);
  let marks = 1;
  if (bits[2]) {
    const m = /^(\d+) marks?$/.exec(bits[2]);
    if (!m) throw new AssessmentError(`${where}, question ${n}: "${bits[2]}" should read "N marks"`);
    marks = Number(m[1]);
  }

  const parts = sections(body);
  const why = parts.find((p) => p.head === "why" || p.head === "solution")?.text.trim() ?? "";
  const scheme = parts.find((p) => p.head === "mark scheme")?.text.trim() ?? "";
  const unknown = parts.slice(1).find((p) => !["why", "solution", "mark scheme"].includes(p.head));
  if (unknown) throw new AssessmentError(`${where}, question ${n}: unknown section "### ${unknown.head}"`);

  const options: string[] = [];
  const right: number[] = [];
  const answers: string[] = [];
  let tolerance = 0;
  const promptLines: string[] = [];
  for (const line of parts[0].text.split("\n")) {
    const option = /^- \[( |x)\] (.+)$/.exec(line);
    const answer = /^Answer: (.+)$/.exec(line);
    if (option && (type === "choice" || type === "multi")) {
      if (option[1] === "x") right.push(options.length);
      options.push(option[2].trim());
    } else if (answer) {
      if (type === "number") {
        const [value, tol] = answer[1].split("±").map((s) => s.trim());
        answers.push(value);
        tolerance = tol ? Number(tol) : 0;
        if (Number.isNaN(tolerance)) throw new AssessmentError(`${where}, question ${n}: bad tolerance`);
      } else if (type === "text") {
        answers.push(...answer[1].split("|").map((s) => s.trim()).filter(Boolean));
      } else {
        answers.push(answer[1].trim());
      }
    } else {
      promptLines.push(line);
    }
  }
  const prompt = promptLines.join("\n").trim();

  const fail = (why: string) => new AssessmentError(`${where}, question ${n}: ${why}`);
  if (!prompt) throw fail("no question");
  if (type === "choice" || type === "multi") {
    if (options.length < 2) throw fail("needs at least two options");
    if (type === "choice" && right.length !== 1) throw fail("a choice question has exactly one right option");
    if (type === "multi" && right.length < 1) throw fail("a multi question needs a right option");
  }
  if (type === "number" || type === "set" || type === "text") {
    if (answers.length < 1) throw fail('needs an "Answer:" line');
  }
  if (type === "number" && parseNumber(answers[0]) === null) throw fail(`"${answers[0]}" is not a number`);
  if (type === "written" && !scheme) throw fail("a written question needs a ### Mark scheme");
  if (!why) throw fail("needs a ### Why (the worked answer)");
  return { n, type, marks, prompt, options, right, answers, tolerance, why, scheme };
}

/** Reads one assessment's Markdown body; the front matter is read by the caller. */
export function parseAssessment(
  data: Record<string, unknown>,
  body: string,
  where: string,
): Assessment {
  const pieces = body.split(/^## +/m);
  const intro = pieces[0].trim();
  const questions = pieces.slice(1).map((piece) => {
    const nl = piece.indexOf("\n");
    return parseQuestion(piece.slice(0, nl < 0 ? undefined : nl).trim(), nl < 0 ? "" : piece.slice(nl + 1), where);
  });
  const seen = new Set<string>();
  for (const q of questions) {
    if (seen.has(q.n)) throw new AssessmentError(`${where}: question ${q.n} appears twice`);
    seen.add(q.n);
  }
  if (typeof data.title !== "string") throw new AssessmentError(`${where}: no title`);
  if (typeof data.pass !== "number") throw new AssessmentError(`${where}: no pass mark`);
  const minutes = typeof data.minutes === "number" ? data.minutes : null;
  return { title: data.title, pass: data.pass, minutes, intro, questions };
}

/** "3", "-0.25", "3/4", "-1/2". */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/^\$|\$$/g, "").replace(/\s+/g, "").replace(/−/g, "-");
  if (!s) return null;
  const frac = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(s);
  if (frac) {
    const d = Number(frac[2]);
    return d === 0 ? null : Number(frac[1]) / d;
  }
  if (!/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?$/i.test(s)) return null;
  return Number(s);
}
