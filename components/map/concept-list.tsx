import Link from "next/link";
import type { MapBatch } from "@/lib/map/app";
import { StatusLabel } from "./status";

const subject = (s: string) => (s === "mathematics" ? "Mathematics" : "Philosophy");

/**
 * One batch's ideas as a plain list, in the order they are taught: each idea,
 * its subject, and where the learner stands with it. A whole row opens the
 * idea's own page, which says what it needs and what it opens up.
 */
export function ConceptList({ batch }: { batch: MapBatch }) {
  const rows = [...batch.concepts].sort((a, b) => a.step - b.step || a.start - b.start);

  return (
    <ol data-testid="concept-list" className="border-t border-line">
      {rows.map((c, i) => (
        <li key={c.id} className="border-b border-line">
          <Link
            href={`/map/${c.id}`}
            data-concept={c.id}
            className="-mx-3 flex min-h-14 items-center gap-4 px-3 py-3 hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
          >
            <span
              aria-hidden="true"
              className="w-6 shrink-0 font-mono text-mono-label tabular-nums text-fg-faint"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 text-body text-fg">{c.title}</span>
            <span className="hidden w-28 shrink-0 text-small text-fg-faint sm:block">
              {subject(c.subject)}
            </span>
            <StatusLabel status={c.status} short className="w-28 shrink-0" />
          </Link>
        </li>
      ))}
    </ol>
  );
}
