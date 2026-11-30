/**
 * The search behind Ctrl K: pages, lessons and concepts, matched on every
 * word typed. Pure, so it is tested without a browser.
 */

export const SEARCH_GROUPS = ["Pages", "Lessons", "Concepts"] as const;
export type SearchGroup = (typeof SEARCH_GROUPS)[number];

export type SearchEntry = {
  group: SearchGroup;
  label: string;
  /** A short second line: a lesson's batch, a concept's subject and course. */
  detail: string;
  href: string;
  /** More words it should be found by. */
  keywords?: string;
};

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "");

/**
 * The entries that contain every word of the query, best first within each
 * group: a title that starts with the query, then one with a word that does,
 * then the rest. With no query, the pages and the first lessons.
 */
export function searchEntries(
  entries: SearchEntry[],
  query: string,
  perGroup = 6,
): SearchEntry[] {
  const q = fold(query.trim());
  const words = q.split(/\s+/).filter(Boolean);
  const scored = entries.flatMap((e) => {
    if (words.length === 0) return e.group === "Concepts" ? [] : [{ e, score: 0 }];
    const label = fold(e.label);
    const text = `${label} ${fold(e.detail)} ${fold(e.keywords ?? "")}`;
    if (!words.every((w) => text.includes(w))) return [];
    const score = label.startsWith(q)
      ? 0
      : words.every((w) => label.split(/[^a-z0-9]+/).some((lw) => lw.startsWith(w)))
        ? 1
        : 2;
    return [{ e, score }];
  });
  return SEARCH_GROUPS.flatMap((g) =>
    scored
      .filter((s) => s.e.group === g)
      // With no query, the order given: pages as in the menu, lessons in teaching order.
      .sort(
        (a, b) => a.score - b.score || (words.length ? a.e.label.localeCompare(b.e.label) : 0),
      )
      .slice(0, perGroup)
      .map((s) => s.e),
  );
}
