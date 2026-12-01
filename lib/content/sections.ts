/**
 * A lesson in parts: the opening, then one part for each level-two heading.
 * Practice questions sit between the parts, each just after the section that
 * teaches what it asks (an item's `after`), so the page reads as one flow.
 * Pure, so the content check, the page and the tests split a lesson alike.
 */

export type LessonPart = {
  /** The section's heading as written, or null for the opening before the first one. */
  heading: string | null;
  /** The MDX of the part, its heading included. */
  source: string;
};

const HEADING = /^## (.+?)\s*$/;
const FENCE = /^(```|~~~)/;

export function splitLesson(body: string): LessonPart[] {
  const parts: LessonPart[] = [];
  let heading: string | null = null;
  let lines: string[] = [];
  let fenced = false;
  const close = () => {
    if (heading !== null || lines.some((l) => l.trim() !== "")) {
      parts.push({ heading, source: lines.join("\n") });
    }
  };
  for (const line of body.split("\n")) {
    if (FENCE.test(line)) fenced = !fenced;
    const m = fenced ? null : line.match(HEADING);
    if (m) {
      close();
      heading = m[1];
      lines = [];
    }
    lines.push(line);
  }
  close();
  return parts;
}

/** The lesson's section headings, in order. */
export function lessonSections(body: string): string[] {
  return splitLesson(body).flatMap((p) => (p.heading === null ? [] : [p.heading]));
}

/** Markup in a heading would make its text differ from what an item's `after` names. */
export const HEADING_MARKUP = /[$*_`[\]<>{}\\]/;
