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
import { visit } from "unist-util-visit";
import { rehypeBlocks } from "./blocks";
import { rehypeReferences } from "./references";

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

const vizTag = /<div data-viz="([a-z0-9-]+)"([^>]*)><\/div>/g;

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

/** A full-size fraction (\dfrac) inside a line of running text towers over the line, pushes the
 *  lines around it apart and can break onto a line of its own. In a formula set inline it is set
 *  as an ordinary inline fraction; displayed formulas, and inline environments such as cases, keep it. */
function inlineFractions() {
  return (tree: Parameters<typeof visit>[0]) => {
    visit(tree, "inlineMath", (node: { value: string; data?: { hChildren?: { type: string; value?: string }[] } }) => {
      if (node.value.includes("\\begin")) return;
      const tex = node.value.replace(/\\dfrac(?![a-zA-Z])/g, "\\frac");
      node.value = tex;
      // remark-math has already copied the source into the HTML it will hand to KaTeX.
      for (const child of node.data?.hChildren ?? []) if (child.type === "text") child.value = tex;
    });
  };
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
      .use(inlineFractions)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeKatex)
      .use(rehypeBlocks)
      .use(rehypeReferences, { course, lesson: id, written: lessonExists })
      .use(rehypeStringify)
      .process(parts),
  );
  // The study plan links straight to a lesson's stretch problems on its problem days.
  const anchored = html.replace(/<h3>(Stretch problems|Challenge)<\/h3>/, '<h3 id="stretch">$1</h3>');
  return { meta: data as LessonMeta, parts: splitParts(anchored) };
}

