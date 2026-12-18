import { parseNumber, type Question } from "./parse";

// Instant marking of the questions that have one right answer, and the spacing of reviews.
// Written questions are marked by the examiner (written.ts), never here.

export type Response =
  | { kind: "choice"; choice: number | null }
  | { kind: "multi"; choices: number[] }
  | { kind: "value"; value: string }
  | { kind: "written"; text: string; photoIds: string[] };

/** One piece of an answer, compared without case, spaces, dollar signs or \left and \right. */
export function normalise(raw: string): string {
  let s = raw
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\$/g, "")
    .replace(/\\left|\\right/g, "")
    .replace(/\\[,;:! ]/g, "")
    .replace(/\s+/g, "")
    .replace(/−/g, "-")
    .replace(/\\(emptyset|varnothing)|∅/g, "∅");
  if (s === "{}" || s === "\\{\\}") s = "∅";
  const n = parseNumber(s);
  return n === null ? s : String(Number(n.toPrecision(12)));
}

/** Splits at commas that are not inside brackets of any kind. */
function splitTop(s: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth--;
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

/** A set's elements, normalised, without repeats; braces around it are optional. */
export function setElements(raw: string): string[] | null {
  let s = raw.trim().replace(/^\$|\$$/g, "").replace(/\\\{/g, "{").replace(/\\\}/g, "}").trim();
  if (/^(\\emptyset|\\varnothing|∅|\{\s*\})$/.test(s)) return [];
  if (s.startsWith("{") && s.endsWith("}")) s = s.slice(1, -1);
  if (!s.trim()) return [];
  const parts = splitTop(s).map(normalise);
  if (parts.some((p) => p === "")) return null;
  return [...new Set(parts)].sort();
}

export function isAnswered(q: Question, r: Response | undefined): boolean {
  if (!r) return false;
  if (r.kind === "choice") return r.choice !== null;
  if (r.kind === "multi") return r.choices.length > 0;
  if (r.kind === "value") return r.value.trim() !== "";
  return r.text.trim() !== "" || r.photoIds.length > 0;
}

/** Whether an instantly marked question was answered rightly. */
export function isRight(q: Question, r: Response | undefined): boolean {
  if (!r || !isAnswered(q, r)) return false;
  switch (q.type) {
    case "choice":
      return r.kind === "choice" && r.choice === q.right[0];
    case "multi":
      return r.kind === "multi" && [...new Set(r.choices)].sort().join() === [...q.right].sort().join();
    case "number": {
      if (r.kind !== "value") return false;
      const got = parseNumber(r.value);
      const want = parseNumber(q.answers[0])!;
      return got !== null && Math.abs(got - want) <= Math.max(q.tolerance, 1e-9 * Math.max(1, Math.abs(want)));
    }
    case "set": {
      if (r.kind !== "value") return false;
      const got = setElements(r.value);
      return got !== null && q.answers.some((a) => setElements(a)?.join("\u0000") === got.join("\u0000"));
    }
    case "text":
      return r.kind === "value" && q.answers.some((a) => normalise(a) === normalise(r.value));
    case "written":
      return false;
  }
}

/** Reads a response sent by the browser, for a question of the given type; null if it is malformed. */
export function readResponse(q: Question, raw: unknown): Response | null {
  if (raw === null || raw === undefined) return null;
  if (typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const index = (v: unknown) => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < q.options.length;
  switch (q.type) {
    case "choice":
      if (r.choice === null) return { kind: "choice", choice: null };
      return index(r.choice) ? { kind: "choice", choice: r.choice as number } : null;
    case "multi":
      return Array.isArray(r.choices) && r.choices.every(index) ? { kind: "multi", choices: r.choices as number[] } : null;
    case "number":
    case "set":
    case "text":
      return typeof r.value === "string" && r.value.length <= 500 ? { kind: "value", value: r.value } : null;
    case "written": {
      const ids = Array.isArray(r.photoIds) ? r.photoIds : [];
      if (typeof r.text !== "string" || r.text.length > 20_000) return null;
      if (ids.length > 6 || !ids.every((id) => typeof id === "string" && /^[0-9a-f-]{36}$/.test(id))) return null;
      return { kind: "written", text: r.text, photoIds: ids as string[] };
    }
  }
}

// Spaced review: each question sits in a box. A right answer moves it up a box and further
// away; a wrong one sends it back to the first box, due again tomorrow.
export const REVIEW_DAYS = [1, 2, 4, 8, 16, 32, 64];

export function nextReview(box: number, right: boolean, now = new Date()): { box: number; due: Date } {
  const next = right ? Math.min(box + 1, REVIEW_DAYS.length - 1) : 0;
  return { box: next, due: new Date(now.getTime() + REVIEW_DAYS[next] * 86_400_000) };
}
