import type { Element, ElementContent, Root, RootContent, Text } from "hast";

// Turns the lesson Markdown's raw blocks into the specification's framed blocks, folded answers
// and scrollable tables. A block's run-in head ("**Example 2 (a median).**") becomes its label:
// EXAMPLE 2 · a median.

type Tone = "plain" | "accent" | "warning";

const KINDS = ["Definition", "Theorem", "Lemma", "Corollary", "Strategy", "Axiom", "Example", "Proof plan", "Proof", "Check"];
const ACCENT = new Set(["Definition", "Theorem", "Lemma", "Corollary", "Strategy", "Axiom", "Principle"]);
const BY_CLASS: Record<string, string> = {
  definition: "Definition",
  theorem: "Theorem",
  proof: "Proof",
  example: "Example",
  check: "Try it",
  gap: "Aside",
};

const text = (value: string): Text => ({ type: "text", value });

function el(tagName: string, className: string[] | undefined, children: ElementContent[], extra: Element["properties"] = {}): Element {
  return { type: "element", tagName, properties: { ...(className ? { className } : {}), ...extra }, children };
}

function classes(node: Element): string[] {
  const c: unknown = node.properties?.className;
  return Array.isArray(c) ? c.map(String) : typeof c === "string" ? c.split(" ") : [];
}

function isElement(node: RootContent | ElementContent | undefined, tag?: string): node is Element {
  return !!node && node.type === "element" && (!tag || node.tagName === tag);
}

function plain(nodes: ElementContent[]): string {
  return nodes.map((n) => (n.type === "text" ? n.value : n.type === "element" ? plain(n.children) : "")).join("");
}

function isBlank(node: ElementContent) {
  return node.type === "text" && node.value.trim() === "";
}

/** Strips the trailing period and any wrapping parentheses from a head's name. */
function trimName(nodes: ElementContent[]): ElementContent[] {
  const out = nodes.map((n) => (n.type === "text" ? { ...n } : n));
  const first = out[0];
  const last = out[out.length - 1];
  if (last?.type === "text") last.value = last.value.replace(/[.:]\s*$/, "");
  if (first?.type === "text" && last?.type === "text" && /^\s*\(/.test(first.value) && /\)\s*$/.test(last.value)) {
    first.value = first.value.replace(/^\s*\(/, "");
    last.value = last.value.replace(/\)\s*$/, "");
  }
  if (out[0]?.type === "text") (out[0] as Text).value = (out[0] as Text).value.replace(/^\s+/, "");
  return out.filter((n) => !(n.type === "text" && n.value === ""));
}

function frame(node: Element): Element {
  const kindClass = classes(node).find((c) => c !== "block") ?? "";
  let kind = BY_CLASS[kindClass] ?? "Aside";
  let name: ElementContent[] = [];
  const children = node.children.filter((c) => !isBlank(c));
  const first = children[0];

  if (isElement(first, "p")) {
    const lead = first.children.findIndex((c) => !isBlank(c));
    const head = first.children[lead];
    const isHead =
      isElement(head) &&
      (head.tagName === "strong" || (head.tagName === "em" && /^Proof\.?$/.test(plain(head.children).trim())));
    if (isHead && isElement(head)) {
      const headNodes = head.children;
      const start = headNodes[0];
      const match = start?.type === "text" ? new RegExp(`^(${KINDS.join("|")})(\\s+[0-9]+[a-z]?)?(?=[\\s.(:]|$)`).exec(start.value) : null;
      if (match) {
        kind = match[1] === "Check" ? "Try it" : match[1] + (match[2] ?? "");
        name = trimName([text((start as Text).value.slice(match[0].length)), ...headNodes.slice(1)]);
      } else {
        name = trimName(headNodes);
      }
      first.children.splice(0, lead + 1);
      const next = first.children[0];
      if (next?.type === "text") next.value = next.value.replace(/^\s+/, "");
      if (first.children.every(isBlank)) children.shift();
    }
  }

  const word = kind.replace(/\s+[0-9]+[a-z]?$/, "");
  const tone: Tone = ACCENT.has(word) ? "accent" : "plain";
  const label: ElementContent[] = [el("span", ["block-kind"], [text(kind)])];
  if (name.length && plain(name).trim()) label.push(el("span", ["block-name"], [text(" · "), ...name]));

  return el("div", ["block-frame", `tone-${tone}`, `block-${kindClass || "aside"}`], [
    el("p", ["block-label"], label),
    el("div", ["block-content"], children),
  ]);
}

function fold(node: Element): Element {
  const summary = node.children.find((c): c is Element => isElement(c, "summary"));
  const rest = node.children.filter((c) => c !== summary && !isBlank(c));
  const words = summary ? plain(summary.children).trim() : "Answer";
  const phrase = words.charAt(0).toLowerCase() + words.slice(1);
  return el("details", undefined, [
    el("summary", undefined, [
      el("span", ["when-closed"], [text(`Show ${phrase}`)]),
      el("span", ["when-open"], [text(`Hide ${phrase}`)]),
    ]),
    el("div", undefined, rest),
  ]);
}

function wrapTable(node: Element): Element {
  return el("div", ["table-wrap", "block-table"], [node], { tabIndex: 0, role: "region", ariaLabel: "Table" });
}

function walk(parent: Root | Element) {
  parent.children = parent.children.map((child) => {
    if (!isElement(child as RootContent)) return child;
    const node = child as Element;
    walk(node);
    if (node.tagName === "div" && classes(node).includes("block")) return frame(node);
    if (node.tagName === "details") return fold(node);
    if (node.tagName === "table") return wrapTable(node);
    return node;
  }) as typeof parent.children;
}

export function rehypeBlocks() {
  return (tree: Root) => walk(tree);
}
