"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { loadTutorThread, showWorkedExample } from "@/app/actions/tutor";
import { Button } from "@/components/ui/button";
import { Cross, Speech } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { MESSAGE_LIMIT, type TutorEvent, type TutorScope } from "@/lib/tutor/events";
import { WORKED_EXAMPLE_AFTER } from "@/lib/tutor/ladder";

// Whether the tutor is open lasts for the visit, so it stays open from one question to the next.
const OPEN_KEY = "axiom.tutor.open";
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const readOpen = () => {
  try {
    return sessionStorage.getItem(OPEN_KEY) === "1";
  } catch {
    return false;
  }
};
const writeOpen = (open: boolean) => {
  try {
    if (open) sessionStorage.setItem(OPEN_KEY, "1");
    else sessionStorage.removeItem(OPEN_KEY);
  } catch {
    // Private browsing without storage: the panel simply closes on the next page.
  }
  listeners.forEach((l) => l());
};

// Opening from the launcher or from a question's own button puts the cursor in the message box.
let focusOnOpen = false;

/** Opens the tutor with its message box ready. A question calls this from its own button. */
export function openTutor() {
  focusOnOpen = true;
  writeOpen(true);
}

type Line = {
  id: string;
  role: "learner" | "tutor";
  kind: "message" | "worked_example";
  /** Typeset HTML once the message is saved; plain text while it streams. */
  html?: string;
  text?: string;
  hintLevel?: number | null;
};

class Refused extends Error {}

/** Reads the reply stream line by line. */
async function* events(body: ReadableStream<Uint8Array>): AsyncGenerator<TutorEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl: number;
    while ((nl = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (line) yield JSON.parse(line) as TutorEvent;
    }
  }
}

/** Rendered on the server by renderMarkdown, which escapes raw HTML. */
function Html({ html }: { html: string }) {
  return (
    <div
      className="[&_.katex-display]:overflow-x-auto [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function Message({ line }: { line: Line }) {
  const label =
    line.role === "learner"
      ? "You"
      : line.kind === "worked_example"
        ? "Worked example · a question like yours"
        : "Tutor";
  return (
    <li
      className={cn(
        "space-y-1.5 text-small",
        line.kind === "worked_example" && "border-l border-accent-500 pl-3",
      )}
      data-role={line.role}
      data-testid="tutor-message"
    >
      <p className="font-mono text-mono-label uppercase text-fg-faint">{label}</p>
      <div className={line.role === "learner" ? "text-fg-secondary" : "text-fg"}>
        {line.html !== undefined ? (
          <Html html={line.html} />
        ) : (
          <p className="whitespace-pre-wrap">{line.text}</p>
        )}
      </div>
      {line.hintLevel ? (
        <p
          className="font-mono text-mono-label uppercase text-fg-faint"
          data-testid="tutor-hint-level"
        >
          Hint · level {line.hintLevel} of 3
        </p>
      ) : null}
    </li>
  );
}

/**
 * The tutor: a round launcher that opens a right-hand panel on a laptop and
 * a bottom sheet on a phone or tablet. Before a question is solved every
 * reply is a hint, chosen and checked on the server.
 */
export function TutorDock({
  scope,
  finished = false,
  attempts = 0,
  partTitle,
  questionLabel,
  aside,
}: {
  scope: TutorScope;
  /** The question is solved or its solution shown: open for discussion. */
  finished?: boolean;
  attempts?: number;
  /** On a capstone: the part the hints are about. */
  partTitle?: string;
  /** On a page of several questions: which one this is, such as "Question 3 of 9". */
  questionLabel?: string;
  /** A control under the mode line, such as a way back to talking about the lesson. */
  aside?: ReactNode;
}) {
  const open = useSyncExternalStore(subscribe, readOpen, () => false);
  const [lines, setLines] = useState<Line[] | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const focusLauncher = useRef(false);
  const ids = useId();
  const scopeKey =
    scope.kind === "question"
      ? scope.instanceId
      : scope.kind === "capstone"
        ? `${scope.capstoneId}/${scope.partId}`
        : scope.lessonId;

  // The page makes room for the panel on a laptop.
  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.tutor = "open";
    return () => {
      delete document.documentElement.dataset.tutor;
    };
  }, [open]);

  // The conversation so far, once the panel is open in this place.
  useEffect(() => {
    if (!open || lines !== null) return;
    let live = true;
    loadTutorThread(scope)
      .then((r) => {
        if (!live) return;
        if (r.ok) setLines(r.messages);
        else {
          setLines([]);
          setNotice(r.message);
        }
      })
      .catch(() => {
        if (!live) return;
        setLines([]);
        setNotice("The conversation could not be loaded.");
      });
    return () => {
      live = false;
    };
    // scopeKey stands for scope, which is a fresh object on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lines, scopeKey]);

  // Opened just now, here or from a question: it slides in, ready to type. Restored on a new
  // page, it is simply there.
  useLayoutEffect(() => {
    if (!open || !focusOnOpen) return;
    focusOnOpen = false;
    panel.current?.classList.add("tutor-panel");
    input.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open && focusLauncher.current) {
      focusLauncher.current = false;
      launcher.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, status]);

  const show = () => openTutor();
  const hide = () => {
    focusLauncher.current = true;
    writeOpen(false);
  };

  const send = useCallback(async () => {
    const message = draft.trim();
    if (!message || pending) return;
    setNotice(null);
    setPending(true);
    setStatus("Thinking");
    setDraft("");
    const mine: Line = {
      id: `mine-${Date.now()}`,
      role: "learner",
      kind: "message",
      text: message,
    };
    const replyId = `reply-${Date.now()}`;
    setLines((l) => [...(l ?? []), mine]);
    let reply = "";
    let answered = false;
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scope, message }),
      });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Refused(body?.message ?? "The tutor could not answer just now.");
      }
      for await (const e of events(res.body)) {
        if (e.type === "mode") {
          setStatus(
            e.mode === "hint" ? "Writing a hint, then checking it gives nothing away" : "Thinking",
          );
        } else if (e.type === "text") {
          reply += e.text;
          const streamed: Line = { id: replyId, role: "tutor", kind: "message", text: reply };
          setLines((l) => [...(l ?? []).filter((x) => x.id !== replyId), streamed]);
        } else if (e.type === "done") {
          answered = true;
          const saved: Line = {
            id: e.id,
            role: "tutor",
            kind: "message",
            html: e.html,
            hintLevel: e.hintLevel,
          };
          setLines((l) => [
            ...(l ?? [])
              .filter((x) => x.id !== replyId)
              .map((x) => (x.id === mine.id ? { ...x, html: e.learnerHtml } : x)),
            saved,
          ]);
          setStatus("The tutor replied.");
        } else {
          throw new Refused(e.message);
        }
      }
      if (!answered) throw new Refused("The reply was cut off. Ask again.");
    } catch (e) {
      // Nothing was saved: take the message back so it can be sent again.
      setLines((l) => (l ?? []).filter((x) => x.id !== mine.id && x.id !== replyId));
      setDraft(message);
      setStatus("");
      setNotice(e instanceof Refused ? e.message : "The tutor could not be reached. Try again.");
    } finally {
      setPending(false);
    }
  }, [draft, pending, scope]);

  const example = async () => {
    if (scope.kind !== "question" || pending) return;
    setPending(true);
    setNotice(null);
    try {
      const r = await showWorkedExample(scope.instanceId);
      if (r.ok) setLines((l) => [...(l ?? []).filter((x) => x.id !== r.message.id), r.message]);
      else setNotice(r.message);
    } catch {
      setNotice("The worked example could not be loaded. Try again.");
    } finally {
      setPending(false);
    }
  };

  const hintMode = scope.kind === "question" && !finished;
  // On a capstone, worked examples never appear: the work is the learner's own.
  const exampleShown = lines?.some((l) => l.kind === "worked_example") ?? false;
  const canAskExample = hintMode && attempts >= WORKED_EXAMPLE_AFTER && !exampleShown;
  const modeLine =
    scope.kind === "lesson"
      ? "Ask about anything in this lesson."
      : scope.kind === "capstone"
        ? `Hints only${partTitle ? `, on ${partTitle}` : ""}. The tutor can point you to an idea or an approach, and never writes any part for you.`
        : `${questionLabel ? `${questionLabel}. ` : ""}${
            finished
              ? "You have finished this question, so ask anything about it."
              : "Hints only until you solve it. A hint lowers the credit for a first answer, as the Hint button does."
          }`;

  return (
    <>
      {/* Room at the end of the page, so the launcher never covers the last line. */}
      <div aria-hidden="true" className="h-16" />
      {open ? null : (
        <button
          ref={launcher}
          type="button"
          onClick={show}
          aria-expanded="false"
          aria-controls={`${ids}-panel`}
          data-testid="tutor-launcher"
          // design-allow: round (the tutor launcher is the one round control)
          className="fixed right-4 bottom-4 z-40 flex size-12 items-center justify-center rounded-full bg-button text-button-text hover:bg-button-wipe sm:right-8 sm:bottom-8"
        >
          <Speech width={20} height={20} />
          <span className="sr-only">Ask the tutor</span>
        </button>
      )}
      {open ? (
        <section
          id={`${ids}-panel`}
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${ids}-title`}
          ref={panel}
          data-testid="tutor-panel"
          onKeyDown={(e) => {
            if (e.key === "Escape") hide();
          }}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 flex h-[85dvh] flex-col border-t border-line bg-canvas",
            "lg:inset-x-auto lg:top-0 lg:right-0 lg:h-dvh lg:w-tutor lg:border-t-0 lg:border-l",
          )}
        >
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-4">
            <h2 id={`${ids}-title`} className="font-mono text-mono-section uppercase text-fg">
              Tutor
            </h2>
            <button
              type="button"
              onClick={hide}
              className="-mr-2 flex size-10 items-center justify-center rounded-control text-fg-secondary hover:text-fg"
            >
              <Cross />
              <span className="sr-only">Close the tutor</span>
            </button>
          </header>
          <p
            className="shrink-0 border-b border-line px-4 py-3 text-small text-fg-secondary"
            data-testid="tutor-mode"
          >
            {modeLine}
          </p>
          {aside ? <div className="shrink-0 border-b border-line px-4 py-3">{aside}</div> : null}
          <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
            {lines === null ? (
              <p className="text-small text-fg-faint">Loading the conversation…</p>
            ) : lines.length === 0 ? (
              <p className="text-small text-fg-faint">
                {hintMode
                  ? "Stuck? Say where, and the tutor will nudge you without giving the answer away."
                  : "Ask a question, and the tutor will talk it through with you."}
              </p>
            ) : (
              <ol className="space-y-5" aria-label="Conversation">
                {lines.map((l) => (
                  <Message key={l.id} line={l} />
                ))}
              </ol>
            )}
            {pending && status ? (
              <p className="mt-5 font-mono text-mono-label uppercase text-fg-faint">{status}…</p>
            ) : null}
          </div>
          <p role="status" className="sr-only">
            {pending ? status : status === "The tutor replied." ? status : ""}
          </p>
          {notice ? (
            <p
              role="alert"
              className="shrink-0 border-t border-line px-4 py-3 text-small text-fg-secondary"
            >
              {notice}
            </p>
          ) : null}
          <form
            className="shrink-0 space-y-3 border-t border-line p-4"
            onSubmit={(e) => {
              e.preventDefault();
              void send();
            }}
          >
            {canAskExample ? (
              <Button
                type="button"
                variant="secondary"
                onClick={example}
                disabled={pending}
                className="w-full"
              >
                Show me a worked example
              </Button>
            ) : null}
            <label htmlFor={`${ids}-input`} className="sr-only">
              Your message to the tutor
            </label>
            <textarea
              ref={input}
              id={`${ids}-input`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send();
                }
              }}
              rows={2}
              maxLength={MESSAGE_LIMIT}
              placeholder={hintMode ? "Where are you stuck?" : "Ask the tutor"}
              className={cn(
                "block max-h-40 min-h-16 w-full resize-none rounded-app border border-line-input bg-transparent px-3 py-2.5 text-body text-fg placeholder:text-fg-disabled sm:text-small",
                "focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus",
              )}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-mono-label uppercase text-fg-faint">
                Maths between $ signs
              </span>
              <Button type="submit" variant="compact" disabled={pending || !draft.trim()}>
                Ask
              </Button>
            </div>
          </form>
        </section>
      ) : null}
    </>
  );
}
