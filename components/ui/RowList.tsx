import Link from "next/link";

export type Row = { key: string; href?: string; title: React.ReactNode; secondary?: React.ReactNode; status?: React.ReactNode };

/** The navigational row list: a hairline above and below each row; each row is one link. */
export function RowList({ rows, label }: { rows: Row[]; label?: string }) {
  return (
    <ol aria-label={label} className="max-w-reading border-t border-hairline">
      {rows.map((row, i) => {
        const inner = (
          <>
            <span className="w-6 shrink-0 font-mono text-mono-label text-ink-faint tabular-nums">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className={`min-w-0 flex-1 ${row.href ? "text-ink" : "text-ink-secondary"}`}>{row.title}</span>
            {row.secondary ? (
              <span className="hidden w-28 shrink-0 text-small text-ink-faint sm:block">{row.secondary}</span>
            ) : null}
            {row.status ? <span className="w-28 shrink-0">{row.status}</span> : null}
          </>
        );
        const cls = "-mx-3 flex min-h-14 items-center gap-4 px-3 py-3";
        return (
          <li key={row.key} className="border-b border-hairline">
            {row.href ? (
              <Link href={row.href} prefetch={false} className={`${cls} hover:bg-raised`}>
                {inner}
              </Link>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
