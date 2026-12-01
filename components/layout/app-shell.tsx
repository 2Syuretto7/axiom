import type { ReactNode } from "react";
import { batchTitle, getContent } from "@/lib/content/lessons";
import { learning } from "@/lib/learn/app";
import { draftsVisible } from "@/lib/learn/content-graph";
import { NAV_GROUPS } from "@/lib/nav";
import type { SearchEntry } from "@/lib/search";
import { CommandPalette } from "./command-palette";
import { ShellProvider } from "./shell-state";
import { Drawer, Sidebar } from "./sidebar";
import { TopBar, type Crumb } from "./top-bar";

/** What search can find: the pages, the open lessons and the concepts on the map. */
function searchIndex(): SearchEntry[] {
  const content = getContent();
  const drafts = draftsVisible();
  const open = new Set(
    content.batches.filter((b) => drafts || b.status === "published").map((b) => b.id),
  );
  const pages: SearchEntry[] = NAV_GROUPS.flatMap((g) =>
    g.items.map((i) => ({
      group: "Pages" as const,
      label: i.label,
      detail: g.group,
      href: i.href,
    })),
  );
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
 * The app shell for the concept map, concept pages and settings: a sidebar
 * (a drawer on a phone or tablet), a top bar with where you are and search,
 * and the page.
 */
export function AppShell({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  return (
    <ShellProvider>
      <div className="app-shell min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-col">
          <TopBar crumbs={crumbs} />
          <main id="main" className="flex-1 px-4 pb-20 pt-8 sm:px-8 lg:px-10">
            {children}
          </main>
        </div>
      </div>
      <Drawer />
      <CommandPalette entries={searchIndex()} />
    </ShellProvider>
  );
}
