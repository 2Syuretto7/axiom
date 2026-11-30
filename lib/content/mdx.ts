/**
 * Turns a lesson's MDX into a React component on the server. Formulas are
 * rendered by KaTeX at build time with the shared macros, strictly: rehype-katex
 * reports a LaTeX error as a message and carries on, so any message at all is
 * turned into a thrown error here, and a broken formula fails the content check
 * rather than reaching the page.
 */
import { compile, run } from "@mdx-js/mdx";
import type { MDXContent } from "mdx/types";
import * as runtime from "react/jsx-runtime";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { KATEX_MACROS } from "./katex-macros";

export async function compileLesson(body: string): Promise<MDXContent> {
  const file = await compile(body, {
    outputFormat: "function-body",
    remarkPlugins: [remarkGfm, remarkMath],
    rehypePlugins: [
      [
        rehypeKatex,
        {
          macros: { ...KATEX_MACROS },
          strict: "error",
          output: "htmlAndMathml",
        },
      ],
    ],
  });
  if (file.messages.length > 0) {
    throw new Error(
      file.messages.map((m) => `${m.line ?? "?"}:${m.column ?? "?"} ${m.reason}`).join("\n"),
    );
  }
  const { default: Content } = await run(file, { ...runtime, baseUrl: import.meta.url });
  return Content;
}
