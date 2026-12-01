import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Alert } from "@/components/ui/icons";

/**
 * The building blocks of a lesson. Each is framed by hairline rules above and
 * below, with a mono label, never a filled card (the frame and its spacing
 * are `.lesson-frame` in app/globals.css). Definitions, principles and
 * theorems carry the rigour; pictures carry the intuition; gaps name the
 * usual mistake.
 */
function Block({
  label,
  name,
  tone = "plain",
  children,
}: {
  label: string;
  name?: string;
  tone?: "plain" | "accent" | "warning";
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "lesson-block lesson-frame",
        tone === "accent" ? "border-t-accent-500" : tone === "warning" ? "border-t-warning" : null,
      )}
    >
      <p
        className={cn(
          "flex items-center gap-2 font-mono text-mono-label uppercase",
          tone === "warning" ? "text-warning" : "text-fg-faint",
        )}
      >
        {tone === "warning" ? <Alert /> : null}
        <span>{label}</span>
        {name ? <span className="text-fg-secondary normal-case">· {name}</span> : null}
      </p>
      {/* The resets are !important because KaTeX's stylesheet is not in a layer, so its
          display margin would otherwise outrank them and a block that starts or ends with a
          formula would sit 18px further from its rule. */}
      <div className="mt-3 [&>*:first-child]:mt-0! [&>*:last-child]:mb-0!">{children}</div>
    </section>
  );
}

export function Definition({ term, children }: { term: string; children: ReactNode }) {
  return (
    <Block label="Definition" name={term} tone="accent">
      {children}
    </Block>
  );
}

export function Principle({ name, children }: { name?: string; children: ReactNode }) {
  return (
    <Block label="Principle" name={name} tone="accent">
      {children}
    </Block>
  );
}

export function Theorem({ name, children }: { name?: string; children: ReactNode }) {
  return (
    <Block label="Theorem" name={name} tone="accent">
      {children}
    </Block>
  );
}

export function Proof({ children }: { children: ReactNode }) {
  return (
    <Block label="Proof">
      {children}
      <p className="mt-2 text-right text-fg-faint" aria-label="End of proof">
        ∎
      </p>
    </Block>
  );
}

export function Example({ name, children }: { name?: string; children: ReactNode }) {
  return (
    <Block label="Example" name={name}>
      {children}
    </Block>
  );
}

/** The Feynman move: a concrete picture to hold the idea in. */
export function Picture({ children }: { children: ReactNode }) {
  return <Block label="Picture it">{children}</Block>;
}

/** A gap in understanding that catches almost everyone. */
export function Gap({ children }: { children: ReactNode }) {
  return (
    <Block label="Watch for" tone="warning">
      {children}
    </Block>
  );
}

/** A quick question to answer before reading on. Put the answer in an Answer block inside it. */
export function Check({ children }: { children: ReactNode }) {
  return <Block label="Try it">{children}</Block>;
}

/** The answer to a Check, folded away until the learner asks for it. */
export function Answer({ children }: { children: ReactNode }) {
  return (
    <details className="group mt-5">
      <summary className="cursor-pointer list-none font-mono text-mono-label uppercase text-link [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">Show answer</span>
        <span className="hidden group-open:inline">Hide answer</span>
      </summary>
      <div className="mt-3 text-fg-secondary [&>*:first-child]:mt-0! [&>*:last-child]:mb-0!">
        {children}
      </div>
    </details>
  );
}

/** What this lesson makes possible next: names the concepts it opens. */
export function Next({ children }: { children: ReactNode }) {
  return <Block label="Where this goes">{children}</Block>;
}
