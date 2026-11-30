/**
 * Telling questions apart. Every served question is fingerprinted, so none
 * is served twice, and an AI-written variant too close to one already seen
 * is turned away.
 */
import { createHash } from "node:crypto";
import type { AnswerSpec } from "@/lib/assess/answers";

/** The words and numbers of a question, without its typesetting. */
export function words(text: string): string[] {
  return (
    text
      .toLowerCase()
      .replace(/\\[a-z]+/g, " ")
      .match(/[a-z0-9]+/g) ?? []
  );
}

/**
 * The same question gives the same fingerprint, however it is typeset and
 * in whatever order its options are listed.
 */
export function fingerprint(prompt: string, answer: AnswerSpec): string {
  const options =
    answer.kind === "choice" ? answer.options.map((o) => words(o).join(" ")).sort() : [];
  const text = [words(prompt).join(" "), ...options].join("|");
  return createHash("sha256").update(text).digest("hex").slice(0, 32);
}

function shingles(text: string, n = 3): Set<string> {
  const w = words(text);
  const out = new Set<string>();
  if (w.length < n) out.add(w.join(" "));
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}

/** How alike two questions read, from 0 to 1: the overlap of their three-word runs. */
export function similarity(a: string, b: string): number {
  const x = shingles(a);
  const y = shingles(b);
  let shared = 0;
  for (const s of x) if (y.has(s)) shared++;
  const union = x.size + y.size - shared;
  return union === 0 ? 1 : shared / union;
}

/**
 * At or above this, an AI-written variant is a near copy, not a new question:
 * a long question with one name or one number changed still scores about 0.8.
 */
export const TOO_CLOSE = 0.7;

export const tooClose = (a: string, b: string) => similarity(a, b) >= TOO_CLOSE;
