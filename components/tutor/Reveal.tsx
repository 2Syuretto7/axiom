"use client";

import { useEffect, useRef } from "react";
import { safeCut, step, type PaceState } from "./reveal";

// A reply revealed at its own steady pace and typeset as it goes. Only the blocks whose HTML
// changed are replaced, and each newly shown word fades in, in the order it was revealed.

type Props = {
  source: string;
  complete: boolean;
  typeset: ((md: string) => string) | null;
  reducedMotion: boolean;
  /** Called once everything that has arrived is shown and the reply is complete. */
  onFinished: () => void;
  onProgress?: () => void;
};

/** Wraps every word after the first `skip` letters of text in a fading span. */
function fadeNewWords(block: Element, skip: number) {
  let seen = 0;
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest(".katex, .tutor-word") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  let order = 0;
  for (const node of nodes) {
    const text = node.data;
    const start = seen;
    seen += text.length;
    if (seen <= skip) continue;
    const from = Math.max(0, skip - start);
    const keep = text.slice(0, from);
    const rest = text.slice(from);
    const frag = document.createDocumentFragment();
    if (keep) frag.append(keep);
    for (const piece of rest.split(/(\s+)/)) {
      if (!piece) continue;
      if (/^\s+$/.test(piece)) {
        frag.append(piece);
        continue;
      }
      const span = document.createElement("span");
      span.className = "tutor-word";
      span.style.animationDelay = `${Math.min(order, 8) * 12}ms`;
      order += 1;
      span.textContent = piece;
      frag.append(span);
    }
    node.replaceWith(frag);
  }
  // Formulas that appear whole fade in too.
  block.querySelectorAll(".katex:not([data-seen])").forEach((k) => {
    k.setAttribute("data-seen", "");
    k.classList.add("tutor-formula-in");
  });
}

function draw(
el: HTMLElement,
old: { html: string; textLength: number }[],
shown: string,
render: Props["typeset"],
still: boolean,
) {
  const html = render ? render(shown) : shown ? `<p>${shown.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)}</p>` : "";
  const template = document.createElement("template");
  template.innerHTML = html;
  const next = Array.from(template.content.children);
  for (let i = 0; i < next.length; i++) {
    const blockHtml = next[i].outerHTML;
    if (old[i]?.html === blockHtml) continue;
    const fresh = next[i].cloneNode(true) as Element;
    const textLength = fresh.textContent?.length ?? 0;
    if (!still) fadeNewWords(fresh, old[i]?.textLength ?? 0);
    const existing = el.children[i];
    if (existing) existing.replaceWith(fresh);
    else el.append(fresh);
    old[i] = { html: blockHtml, textLength };
  }
  while (el.children.length > next.length) el.lastElementChild?.remove();
  old.length = next.length;
}

export function Reveal({ source, complete, typeset, reducedMotion, onFinished, onProgress }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const latest = useRef({ source, complete, typeset, onFinished, onProgress, reducedMotion });
  const pace = useRef<PaceState>({ shown: 0, rate: 0 });
  const blocks = useRef<{ html: string; textLength: number }[]>([]);
  const finished = useRef(false);

  useEffect(() => {
    latest.current = { source, complete, typeset, onFinished, onProgress, reducedMotion };
  });

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const { source: text, complete: whole, typeset: render, reducedMotion: still } = latest.current;
      const dt = (now - last) / 1000;
      last = now;
      pace.current = step(pace.current, text.length, whole, dt);
      const shownText = safeCut(text, pace.current.shown, whole && pace.current.shown >= text.length);
      if (root.current) draw(root.current, blocks.current, shownText, render, still);
      latest.current.onProgress?.();
      if (whole && pace.current.shown >= text.length) {
        if (!finished.current) {
          finished.current = true;
          latest.current.onFinished();
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // The loop reads the latest props through the ref.
  }, []);

  // Restart the loop when more text arrives after it finished (it does not, but be safe).
  useEffect(() => {
    if (finished.current && !complete) finished.current = false;
  }, [complete]);

  return <div ref={root} className="tutor-body" />;
}
