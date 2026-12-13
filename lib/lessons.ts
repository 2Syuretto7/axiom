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
};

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
  const { data, content } = matter(fs.readFileSync(file, "utf8"));
  const html = String(
    await unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkMath)
      .use(remarkRehype, { allowDangerousHtml: true })
      .use(rehypeRaw)
      .use(rehypeKatex)
      .use(rehypeStringify)
      .process(content),
  );
  return { meta: data as LessonMeta, html };
}
