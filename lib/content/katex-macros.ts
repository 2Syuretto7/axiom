/**
 * LaTeX macros shared by every lesson, so notation is written once and stays
 * consistent across the whole course.
 */
export const KATEX_MACROS: Record<string, string> = {
  "\\N": "\\mathbb{N}",
  "\\Z": "\\mathbb{Z}",
  "\\Q": "\\mathbb{Q}",
  "\\R": "\\mathbb{R}",
  "\\C": "\\mathbb{C}",
  "\\set": "\\{#1\\}",
  "\\abs": "\\left|#1\\right|",
  "\\card": "\\#\\,#1",
  "\\defeq": "\\mathrel{:=}",
};
