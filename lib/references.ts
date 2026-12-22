import type { Element, ElementContent, Root } from "hast";
import { findCourse } from "./curriculum";
import { findLesson } from "./units";

// Lessons point to one another by number: "L1.3.2.1", "C2.4". This turns each number in the prose
// into a link, with the title it stands for shown on hover, so that every connection can be followed.

const NUMBER = /\b(?:L\d+\.\d+\.\d+\.\d+|C\d+\.\d+)\b(?!\.\d)/g;

const SKIP = new Set(["a", "code", "pre", "script", "style", "svg", "summary"]);

function skipped(node: Element) {
  if (SKIP.has(node.tagName)) return true;
  const c = node.properties?.className;
  return Array.isArray(c) && c.some((x) => String(x).startsWith("katex"));
}

type Page = { course: string; lesson: string; written: (course: string, lesson: string) => boolean };

/** Where a number leads, or undefined when it names the page it stands on or nothing written yet. */
function reference(number: string, from: Page) {
  if (number.startsWith("C")) {
    const course = findCourse(number);
    return course && number !== from.course ? { href: `/courses/${number}`, title: course.title } : undefined;
  }
  const course = `C${number.slice(1).split(".").slice(0, 2).join(".")}`;
  const place = findLesson(course, number);
  return place && number !== from.lesson && from.written(course, number) ? { href: `/courses/${course}/${number}`, title: place.lesson.title } : undefined;
}

export function rehypeReferences(from: Page) {
  function link(children: ElementContent[]): ElementContent[] {
    return children.flatMap((node): ElementContent[] => {
      if (node.type === "element") {
        if (!skipped(node)) node.children = link(node.children);
        return [node];
      }
      if (node.type !== "text") return [node];
      const out: ElementContent[] = [];
      let last = 0;
      for (const match of node.value.matchAll(NUMBER)) {
        const to = reference(match[0], from);
        if (!to) continue;
        if (match.index > last) out.push({ type: "text", value: node.value.slice(last, match.index) });
        out.push({
          type: "element",
          tagName: "a",
          properties: { href: to.href, title: to.title, className: ["reference"] },
          children: [{ type: "text", value: match[0] }],
        });
        last = match.index + match[0].length;
      }
      if (last === 0) return [node];
      if (last < node.value.length) out.push({ type: "text", value: node.value.slice(last) });
      return out;
    });
  }
  return (tree: Root) => {
    tree.children = link(tree.children as ElementContent[]);
  };
}
