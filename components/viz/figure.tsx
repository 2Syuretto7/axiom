import type { ReactNode } from "react";

/**
 * The frame every visualisation sits in: hairline rules and a mono label,
 * like the other lesson blocks, then the interactive part, then a text
 * description that says in words everything the drawing shows. The
 * description is the figure's caption, so it is also its accessible name.
 */
export function Figure({
  kind,
  title,
  description,
  children,
}: {
  kind: string;
  title: string;
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="viz lesson-frame" data-viz={kind}>
      <p className="flex items-center gap-2 font-mono text-mono-label uppercase text-fg-faint">
        <span>Explore</span>
        <span className="text-fg-secondary normal-case">· {title}</span>
      </p>
      <div className="mt-3">{children}</div>
      <figcaption className="mt-5 text-small text-fg-secondary">{description}</figcaption>
    </figure>
  );
}
