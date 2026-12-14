import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

const root = path.join(process.cwd(), "content", "lessons");

export type LessonMeta = {
  id: string;
  title: string;
  minutes: number;
  needs: string[];
  usedBy: string[];
  meets: string[];
  /** The textbook sections a lesson follows, for courses with textbooks. */
  sources?: string;
};

/** A lesson is prose with interactive visualisations between it. */
export type LessonPart =
  | { kind: "html"; html: string }
  | { kind: "viz"; name: string; props: Record<string, string> };

const vizTag = /<div data-viz="([a-z-]+)"([^>]*)><\/div>/g;

function splitParts(html: string): LessonPart[] {
  const parts: LessonPart[] = [];
  let last = 0;
  for (const match of html.matchAll(vizTag)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ kind: "html", html: html.slice(last, index) });
    const props: Record<string, string> = {};
    for (const attr of match[2].matchAll(/data-([a-z-]+)="([^"]*)"/g)) props[attr[1]] = attr[2];
    parts.push({ kind: "viz", name: match[1], props });
    last = index + match[0].length;
  }
  if (last < html.length) parts.push({ kind: "html", html: html.slice(last) });
  return parts;
}

export function lessonExists(course: string, id: string): boolean {
  return fs.existsSync(path.join(root, course, `${id}.md`));
}

export function writtenLessons(course: string): string[] {
  const dir = path.join(root, course);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

export async function loadLesson(course: string, id: string) {
  const file = path.join(root, course, `${id}.md`);
  if (!fs.existsSync(file)) return undefined;
  const { data, content: source } = matter(fs.readFileSync(file, "utf8"));
  // A display formula written on one line as $$…$$ becomes a fenced block, so it is set as display maths.
  const content = source.replace(/^([ \t]*)\$\$(.+?)\$\$[ \t]*$/gm, "$1$$$$\n$1$2\n$1$$$$");
  // In a numbered exercise, each part (a), (b), ... on its own indented line starts a new line.
  const parts = content.replace(/([^\n])\n(?=[ \t]+\([a-z]\) )/g, "$1\\\n");
  const html = String(
    await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeKatex)
      .use(rehypeStringify)
      .process(parts),
  );
  // A paragraph that opens with a bold run-in head (Proof., Remark.) is marked, so it is set flush.
  const marked = html.replaceAll("<p><strong>", '<p class="run-in"><strong>');
  return { meta: data as LessonMeta, parts: splitParts(marked) };
}
