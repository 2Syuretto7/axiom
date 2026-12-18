// What the assessment endpoints send, and one way to call them.

import type { PublicQuestion, QuestionKey } from "@/lib/assess/load";
import type { Response as Answer } from "@/lib/assess/mark";
import type { AnswerStatus } from "@/lib/assess/store";

export type { Answer, PublicQuestion, QuestionKey, AnswerStatus };

export type Marked = {
  right: boolean | null;
  key: QuestionKey;
  marks?: number | null;
  outOf?: number;
  status?: AnswerStatus;
  feedback?: string;
  reading?: string;
};

export type UnitRecord = { attempts: number; best: number | null; outOf: number | null; passed: boolean; passedAt: string | null };
export type Progress = { units: Record<string, UnitRecord>; exam: UnitRecord | null; reviewDue: number };

export type ExamAnswerView = {
  question: PublicQuestion;
  response: Answer | null;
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

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export async function call<T>(url: string, init?: { method?: string; body?: unknown; form?: FormData }): Promise<T> {
  let res: globalThis.Response;
  try {
    res = await fetch(url, {
      method: init?.method ?? (init?.body !== undefined || init?.form ? "POST" : "GET"),
      headers: init?.body !== undefined ? { "content-type": "application/json" } : undefined,
      body: init?.form ?? (init?.body !== undefined ? JSON.stringify(init.body) : undefined),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Axiom can’t be reached. Check the connection and try again.", 0);
  }
  let data: { ok?: boolean; message?: string } & Record<string, unknown> = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok || data.ok === false) throw new ApiError(data.message ?? "Something went wrong. Try again.", res.status);
  return data as T;
}

/** How to write an answer of each kind, under its box. */
export const HINTS: Record<string, string> = {
  number: "A number. Fractions like 3/4 and negatives like -2 are fine.",
  set: "A set, like {1, 2, 3}. Order does not matter; {} is the empty set.",
  text: "A short answer.",
};
