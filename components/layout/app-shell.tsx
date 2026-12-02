import type { ReactNode } from "react";
import { batchTitle, getContent } from "@/lib/content/lessons";
import { learning } from "@/lib/learn/app";
import { draftsVisible } from "@/lib/learn/content-graph";
import { NAV_ITEMS } from "@/lib/nav";
import type { SearchEntry } from "@/lib/search";
import { CommandPalette } from "./command-palette";
import { Frame } from "./frame";
import { ShellProvider } from "./shell-state";
import { MainNav } from "./top-bar";

/** What search can find: the pages, the open lessons and the concepts on the map. */
function searchIndex(): SearchEntry[] {
  const content = getContent();
  const drafts = draftsVisible();
  const open = new Set(
    content.batches.filter((b) => drafts || b.status === "published").map((b) => b.id),
  );
  const pages: SearchEntry[] = NAV_ITEMS.map((i) => ({
    group: "Pages" as const,
    label: i.label,
    detail: i.short,
    href: i.href,
  }));
  const lessons: SearchEntry[] = learning().graph.lessons.map((l) => {
    const info = content.lessons.find((x) => x.id === l.id);
    return {
      group: "Lessons",
      label: l.title,
      detail: info ? batchTitle(info.batch) : "Lesson",
      href: `/lessons/${l.id}`,
      keywords: info?.dek,
    };
  });
  const concepts: SearchEntry[] = [...content.concepts.values()]
    .filter((c) => open.has(c.batch))
    .map((c) => ({
      group: "Concepts",
      label: c.title,
      detail: `${c.subject === "mathematics" ? "Maths" : "Philosophy"} ${c.course}`,
      href: `/map/${c.id}`,
      keywords: c.summary,
    }));
  return [...pages, ...lessons, ...concepts];
}

/**
 * Every signed-in page: the frame, with the top bar's links and search. All
 * navigation is on the top bar; there is no sidebar.
 */
export function AppShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <ShellProvider>
      <Frame nav={<MainNav />} footer={footer}>
        {children}
      </Frame>
      <CommandPalette entries={searchIndex()} />
    </ShellProvider>
  );
}
