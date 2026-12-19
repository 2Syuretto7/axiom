import "server-only";
import { COOKIE, readToken } from "@/lib/auth/token";
import { hasApiKey } from "./claude";
import { findQuestion, isOwnQuestionId, isReviewQuestionId, loadTutorLesson, type LessonQuestion, type TutorLesson } from "./lesson";
import type { Place } from "./store";

// The checks every tutor request passes, in the specification's order, each with its answer.

export const MISSING_KEY = "The tutor is not set up on this deployment: its Anthropic API key is missing.";

export function json(status: number, body: unknown) {
  return Response.json(body, { status, headers: { "cache-control": "no-store" } });
}

export const refuse = (status: number, message: string) => json(status, { ok: false, message });

/** The Origin header, when there is one, must name this site's host. */
export function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function cookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

export async function signedIn(request: Request): Promise<boolean> {
  return (await readToken(cookieValue(request, COOKIE))) !== null;
}

export type Scope = { kind: "lesson"; lessonId: string } | { kind: "question"; lessonId: string; questionId: string };

export function parseScope(value: unknown): Scope | null {
  if (!value || typeof value !== "object") return null;
  const s = value as Record<string, unknown>;
  const ok = (v: unknown) => typeof v === "string" && v.length > 0 && v.length <= 200;
  if (s.kind === "lesson" && ok(s.lessonId)) return { kind: "lesson", lessonId: s.lessonId as string };
  if (s.kind === "question" && ok(s.lessonId) && ok(s.questionId)) {
    return { kind: "question", lessonId: s.lessonId as string, questionId: s.questionId as string };
  }
  return null;
}

export type ResolvedPlace = { place: Place; lesson: TutorLesson; lessonQuestion: LessonQuestion | null };

/** The place, if it exists and is open to the learner. */
export function resolvePlace(scope: Scope): ResolvedPlace | null {
  const lesson = loadTutorLesson(scope.lessonId);
  if (!lesson) return null;
  if (scope.kind === "lesson") return { place: { lessonId: scope.lessonId, questionId: null }, lesson, lessonQuestion: null };
  const lessonQuestion = findQuestion(lesson, scope.questionId);
  if (!lessonQuestion && !isOwnQuestionId(scope.questionId) && !isReviewQuestionId(scope.questionId)) return null;
  return { place: { lessonId: scope.lessonId, questionId: scope.questionId }, lesson, lessonQuestion };
}

export { hasApiKey };
