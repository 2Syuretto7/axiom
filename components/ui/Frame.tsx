// The frame: one centred column at most 1440 px wide, shared by the bar, every page and the footer.
export function Frame({ children, className = "", wide = false }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return <div className={`mx-auto w-full px-4 sm:px-8 ${wide ? "" : "max-w-page"} ${className}`}>{children}</div>;
}

export function Eyebrow({ children, as: Tag = "p", className = "" }: { children: React.ReactNode; as?: "p" | "span"; className?: string }) {
  return <Tag className={`font-mono text-mono-label text-ink-faint uppercase ${className}`}>{children}</Tag>;
}

/** The app page wrapper's inner frame: 32 px above, 80 px below. */
export function Page({ children }: { children: React.ReactNode }) {
  return <Frame className="flex-1 pt-8 pb-20">{children}</Frame>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  flush = false,
  quiet = false,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  flush?: boolean;
  quiet?: boolean;
}) {
  return (
    <header className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-3 ${flush ? "" : "mb-10"}`}>
      <div>
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h1 className={`text-page-title ${eyebrow ? "mt-3" : ""}`}>{title}</h1>
        {description ? (
          <p className={`mt-3 max-w-measure text-ink-secondary ${quiet ? "text-small" : "text-body"}`}>{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-4 md:gap-3">{actions}</div> : null}
    </header>
  );
}

export function PageSection({
  id,
  label,
  description,
  children,
  className = "",
}: {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={`border-t border-hairline py-10 ${className}`}>
      <h2 id={id} className="font-mono text-mono-section font-medium text-ink-faint uppercase">
        {label}
      </h2>
      {description ? <p className="mt-3 max-w-measure text-ink-secondary">{description}</p> : null}
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}

export function EmptyState({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-measure border-t border-hairline pt-8">
      <Eyebrow>{eyebrow}</Eyebrow>
      <p className="mt-3 text-h5 text-ink">{title}</p>
      <p className="mt-2 text-ink-secondary">{children}</p>
    </div>
  );
}
