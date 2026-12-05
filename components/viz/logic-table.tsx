import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TableColumn = {
  label: string;
  values: boolean[];
  /** The column that answers the figure's question, such as the whole sentence. */
  strong?: boolean;
};

export type RowNote = { word: string; icon: ReactNode; tone: "warning" | "active" } | null;

/**
 * A truth table as the Foundations 7 figures draw it: a column for each
 * letter and each sentence, T and F in the standard order, and a last
 * column that names, with an icon and a word, what each marked row shows.
 * It scrolls sideways inside itself on a narrow screen, never the page.
 */
export function LogicTable({
  caption,
  columns,
  notes,
  hidden,
}: {
  caption: string;
  columns: TableColumn[];
  notes?: RowNote[];
  /** Rows left out of view, such as those where a premise is false. */
  hidden?: boolean[];
}) {
  const count = columns[0]?.values.length ?? 0;
  return (
    <div className="mt-4 overflow-x-auto" data-testid="table">
      <table className="w-full border-collapse font-mono text-small">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.label}
                scope="col"
                className={cn(
                  "whitespace-nowrap border-b border-line px-2 py-1.5 text-left font-normal",
                  c.strong ? "text-fg" : "text-fg-faint",
                )}
              >
                {c.label}
              </th>
            ))}
            {notes ? (
              <th
                scope="col"
                className="border-b border-line px-2 py-1.5 text-left font-normal text-fg-faint"
              >
                Row
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: count }, (_, i) => {
            if (hidden?.[i]) return null;
            const note = notes?.[i] ?? null;
            return (
              <tr
                key={i}
                data-row={i + 1}
                data-note={note ? note.tone : undefined}
                className={note?.tone === "active" ? "bg-active-fill" : undefined}
              >
                {columns.map((c) => (
                  <td
                    key={c.label}
                    className={cn(
                      "border-b border-line px-2 py-1.5",
                      c.strong ? "text-fg" : "text-fg-secondary",
                    )}
                  >
                    {c.values[i] ? "T" : "F"}
                  </td>
                ))}
                {notes ? (
                  <td className="whitespace-nowrap border-b border-line px-2 py-1.5">
                    {note ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 font-sans",
                          note.tone === "warning" ? "text-warning" : "text-active",
                        )}
                      >
                        {note.icon}
                        {note.word}
                      </span>
                    ) : null}
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
