// The tutor's typesetter, the same on the server (saved messages) and in the browser (the
// reply as it streams), so the saved reply replaces the streamed one without a flicker.
// CommonMark via micromark, with $…$ and $$…$$ maths by KaTeX. Raw HTML in the source is
// escaped, never passed through, so the result is safe to set as inner HTML.

import { micromark } from "micromark";
import { gfmStrikethrough, gfmStrikethroughHtml } from "micromark-extension-gfm-strikethrough";
import { math, mathHtml } from "micromark-extension-math";

const katexOptions = {
  throwOnError: false,
  strict: "ignore" as const,
  trust: false,
  output: "htmlAndMathml" as const,
};

export function renderMarkdown(source: string): string {
  const html = micromark(source, {
    extensions: [math(), gfmStrikethrough({ singleTilde: false })],
    htmlExtensions: [mathHtml(katexOptions), gfmStrikethroughHtml()],
  });
  // Every wide code block scrolls from the keyboard.
  return html.replace(/<pre>/g, '<pre tabindex="0">');
}

/** A numbered transcript: each line numbered on the left, crossed-out lines struck through. */
export function renderTranscript(transcript: string, question = ""): string {
  const lines = parseTranscript(transcript);
  const items = lines
    .map(
      ({ n, text }) =>
        `<li><span class="tutor-line-number" aria-hidden="true">${n}</span><div>${renderMarkdown(text || " ")}</div></li>`,
    )
    .join("");
  const q = question.trim()
    ? `<p class="tutor-mono-label">Question</p><div class="tutor-transcript-question">${renderMarkdown(question)}</div>`
    : "";
  return `${q}<ol class="tutor-transcript">${items}</ol>`;
}

/** "1. text" lines back into numbered lines. Lines without a number carry on the numbering. */
export function parseTranscript(transcript: string): { n: number; text: string }[] {
  const out: { n: number; text: string }[] = [];
  for (const raw of transcript.split("\n")) {
    if (!raw.trim()) continue;
    const m = /^(\d+)\.\s?(.*)$/.exec(raw);
    if (m) out.push({ n: Number(m[1]), text: m[2] });
    else out.push({ n: (out.at(-1)?.n ?? 0) + 1, text: raw });
  }
  return out;
}

export const formatTranscript = (lines: { n: number; text: string }[]) => lines.map((l) => `${l.n}. ${l.text}`).join("\n");
