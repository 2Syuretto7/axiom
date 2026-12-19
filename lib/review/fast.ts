import { normalise, setElements } from "@/lib/assess/mark";
import { parseNumber } from "@/lib/assess/parse";
import { close, sameFormula, valueOf } from "./expr";

// Fast review questions: short, timed, one exact answer. This file holds what a written fast
// question is, the code check that it agrees with an independent solve, and the marking of the
// learner's answer. It has no model and no database, so it is tested directly.

export type FastType = "choice" | "number" | "expression" | "text";

export type FastQuestion = {
  type: FastType;
  /** The question, in Markdown with $…$ maths. */
  prompt: string;
  /** choice: the options, in Markdown. */
  options: string[];
  /** choice: the index of the right option. */
  right: number;
  /** number, expression and text: the answer, and other forms a marker accepts. */
  answer: string;
  alsoAccepted: string[];
  /** number: plain arithmetic that computes the answer, checked by code ("" if none). */
  check: string;
  /** The worked answer, in Markdown. */
  why: string;
  /** The time allowed, in seconds (20 to 60). */
  seconds: number;
};

export type FastSolve = { answer: string; choice: number; confident: boolean };

export const MIN_SECONDS = 20;
export const MAX_SECONDS = 60;

export const clampSeconds = (s: number) =>
  Math.max(MIN_SECONDS, Math.min(MAX_SECONDS, Math.round((Number.isFinite(s) ? s : 40) / 5) * 5));

const accepted = (q: FastQuestion) => [q.answer, ...q.alsoAccepted].map((a) => a.trim()).filter(Boolean);

/** A number written as a number, a fraction or plain arithmetic such as 2^10 or sqrt(2)/2. */
export function numeric(raw: string): number | null {
  const s = raw.trim();
  if (!s || s.length > 120) return null;
  const n = parseNumber(s.replace(/,(?=\d{3}\b)/g, ""));
  if (n !== null) return n;
  return valueOf(s);
}

/** Whether a response matches one accepted form of the answer. Null when it cannot be read. */
export function matches(q: FastQuestion, response: string): boolean | null {
  const r = response.trim();
  if (!r) return false;
  switch (q.type) {
    case "choice":
      return null;
    case "number": {
      const got = numeric(r);
      if (got === null) return null;
      return accepted(q).some((a) => {
        const want = numeric(a);
        return want !== null && close(got, want, 1e-9);
      });
    }
    case "expression": {
      let unreadable = false;
      for (const a of accepted(q)) {
        const same = sameFormula(a, r);
        if (same) return true;
        if (same === null) unreadable = true;
      }
      return unreadable ? null : false;
    }
    case "text": {
      if (accepted(q).some((a) => normalise(a) === normalise(r))) return true;
      // A set or a list written either way round.
      const got = setElements(r);
      if (got && got.length > 1) return accepted(q).some((a) => setElements(a)?.join("\u0000") === got.join("\u0000"));
      return false;
    }
  }
}

/**
 * The code check on a newly written question. Returns why it is held back, or null when the
 * writer and the independent solver agree and the question is well formed.
 */
export function disagreement(q: FastQuestion, solve: FastSolve): string | null {
  if (!q.prompt.trim()) return "no question";
  if (q.prompt.length > 1200) return "too long for a fast question";
  if (!q.why.trim()) return "no worked answer";
  if (!solve.confident) return "the solver was not confident";
  if (q.type === "choice") {
    if (q.options.length < 2 || q.options.length > 6) return "needs two to six options";
    if (!Number.isInteger(q.right) || q.right < 0 || q.right >= q.options.length) return "no right option";
    if (new Set(q.options.map(normalise)).size !== q.options.length) return "two options are the same";
    return solve.choice === q.right ? null : `the solver chose option ${solve.choice}, not ${q.right}`;
  }
  if (!q.answer.trim()) return "no answer";
  if (q.type === "number") {
    const want = numeric(q.answer);
    if (want === null) return `"${q.answer}" is not a number`;
    if (q.check.trim()) {
      const computed = valueOf(q.check);
      if (computed !== null && !close(computed, want, 1e-9)) return `the check ${q.check} gives ${computed}, not ${want}`;
    }
  }
  if (q.type === "expression" && sameFormula(q.answer, q.answer) === null) return `"${q.answer}" cannot be read as a formula`;
  const agree = matches(q, solve.answer);
  if (agree === null) return `the solver's answer "${solve.answer}" cannot be read`;
  return agree ? null : `the solver's answer "${solve.answer}" differs from "${q.answer}"`;
}

/** A learner's response to a fast question. */
export type FastResponse = { kind: "choice"; choice: number | null } | { kind: "value"; value: string };

export function readFastResponse(q: FastQuestion, raw: unknown): FastResponse | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (q.type === "choice") {
    if (r.choice === null) return { kind: "choice", choice: null };
    const ok = typeof r.choice === "number" && Number.isInteger(r.choice) && r.choice >= 0 && r.choice < q.options.length;
    return ok ? { kind: "choice", choice: r.choice as number } : null;
  }
  return typeof r.value === "string" && r.value.length <= 300 ? { kind: "value", value: r.value } : null;
}

/** Marks a learner's response: right only when it is surely right. */
export function markFast(q: FastQuestion, r: FastResponse | null): boolean {
  if (!r) return false;
  if (q.type === "choice") return r.kind === "choice" && r.choice === q.right;
  if (r.kind !== "value") return false;
  return matches(q, r.value) === true;
}

/** A question's text reduced for spotting a repeat: no maths markup, spacing or case. */
export function fingerprint(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/[\s${}\\.,;:!?]/g, "");
}
