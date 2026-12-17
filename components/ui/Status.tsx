import { ArrowRight, Book, Check, Clock, Cross, HalfCircle, Lock, Pause, Spinner } from "./Icons";

// Status is never colour alone: every state is an icon and a word.

export type LabelState = "done" | "complete" | "due" | "started" | "learnt" | "next" | "locked" | "planned";

const LABEL: Record<LabelState, { colour: string; Icon: (p: { size?: number }) => React.ReactElement }> = {
  done: { colour: "text-success", Icon: Check },
  complete: { colour: "text-ink", Icon: Check },
  due: { colour: "text-warning", Icon: Clock },
  started: { colour: "text-link", Icon: Book },
  learnt: { colour: "text-ink", Icon: Book },
  next: { colour: "text-ink", Icon: ArrowRight },
  locked: { colour: "text-ink-faint", Icon: Lock },
  planned: { colour: "text-ink-faint", Icon: Pause },
};

/** The mono status label for rows and detail pages. */
export function StatusLabel({ state, children, className = "" }: { state: LabelState; children: React.ReactNode; className?: string }) {
  const { colour, Icon } = LABEL[state];
  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-mono-label uppercase ${colour} ${className}`}>
      <Icon size={14} />
      {children}
    </span>
  );
}

export type TagState = "success" | "complete" | "ready" | "progress" | "working" | "due" | "failed" | "idle" | "locked";

const TAG: Record<TagState, { look: string; Icon: (p: { size?: number }) => React.ReactElement }> = {
  success: { look: "bg-success-fill text-success-ink border-transparent", Icon: Check },
  complete: { look: "text-ink", Icon: Check },
  ready: { look: "text-ink", Icon: ArrowRight },
  progress: { look: "text-ink-secondary", Icon: HalfCircle },
  working: { look: "text-ink-secondary", Icon: Spinner },
  due: { look: "text-warning", Icon: Clock },
  failed: { look: "text-error", Icon: Cross },
  idle: { look: "text-ink-faint", Icon: Pause },
  locked: { look: "text-ink-faint", Icon: Lock },
};

export function StatusTag({ state, children }: { state: TagState; children: React.ReactNode }) {
  const { look, Icon } = TAG[state];
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 border border-tag px-2 text-dense font-medium ${look}`}>
      <Icon />
      {children}
    </span>
  );
}

export function Badge({ strong = false, children }: { strong?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex h-7 items-center gap-1.5 px-2 text-small font-medium ${
        strong ? "bg-success-fill text-success-ink" : "bg-hairline text-ink"
      }`}
    >
      {strong ? <Check /> : null}
      {children}
    </span>
  );
}

export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex h-5 items-center border border-tag px-1.5 font-mono text-mono-label text-ink-secondary uppercase">
      {children}
    </span>
  );
}
