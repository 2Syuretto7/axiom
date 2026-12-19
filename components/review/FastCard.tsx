"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { call } from "@/components/assess/api";
import { Button } from "@/components/ui/Button";
import { Alert, Check, Clock, Cross } from "@/components/ui/Icons";
import type { FastView } from "@/lib/review/session";

// One fast question. It starts covered: only where it comes from and its time limit show. Start
// fetches the question from the server and starts the timer at the same moment. Time running
// out locks the answer and hands it in as it stands.

type Response = { kind: "choice"; choice: number | null } | { kind: "value"; value: string };
type Result = NonNullable<FastView["result"]>;

const HINTS: Record<string, string> = {
  number: "A number. Fractions like 3/4 and negatives like -2 are fine.",
  expression: "A formula, like 3x^2 + 1 or sqrt(x)/2.",
  text: "A short answer.",
};

const inputClass =
  "block h-10 w-full max-w-[420px] border border-input bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-disabled disabled:text-ink-secondary sm:text-small";

const seconds = (ms: number) => Math.max(0, Math.ceil(ms / 1000));

export function FastCard({
  view: initial,
  number,
  blocked,
  onRunning,
}: {
  view: FastView;
  number: number;
  /** Another question's timer is running. */
  blocked: boolean;
  onRunning: (running: boolean) => void;
}) {
  const id = useId();
  const [view, setView] = useState(initial);
  const [response, setResponse] = useState<Response | null>(null);
  const [left, setLeft] = useState<number | null>(initial.left);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const deadline = useRef<number | null>(null);
  const handedIn = useRef(false);
  const responseRef = useRef<Response | null>(null);
  const box = useRef<HTMLInputElement>(null);

  const q = view.question;
  const result = view.result;
  const running = view.state === "started" && !result;

  useEffect(() => {
    onRunning(running);
  }, [running, onRunning]);

  const handIn = useCallback(async () => {
    if (handedIn.current) return;
    handedIn.current = true;
    setBusy(true);
    setProblem("");
    try {
      const out = await call<{ result: Result }>("/api/review/answer", { body: { id: view.id, response: responseRef.current } });
      setView((v) => ({ ...v, state: "answered", result: out.result }));
    } catch (error) {
      handedIn.current = false;
      setProblem(error instanceof Error ? error.message : "Your answer could not be marked. Try again.");
    } finally {
      setBusy(false);
    }
  }, [view.id]);

  // The clock: it counts down from the moment the question arrives, and hands in at zero.
  useEffect(() => {
    if (!running) return;
    // A question already started when the page loaded: its time left came from the server.
    deadline.current ??= performance.now() + (initial.left ?? 0);
    const tick = () => {
      const ms = deadline.current! - performance.now();
      setLeft(Math.max(0, ms));
      if (ms <= 0) handIn();
    };
    tick();
    const timer = setInterval(tick, 200);
    return () => clearInterval(timer);
  }, [running, handIn, initial.left]);

  useEffect(() => {
    if (running) box.current?.focus({ preventScroll: true });
  }, [running]);

  async function start() {
    setBusy(true);
    setProblem("");
    try {
      const out = await call<{ question: FastView }>("/api/review/start", { body: { id: view.id } });
      deadline.current = performance.now() + (out.question.left ?? 0);
      setLeft(out.question.left);
      setView(out.question);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The question could not be fetched. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const set = (r: Response) => {
    responseRef.current = r;
    setResponse(r);
  };

  const timeUp = running && left !== null && left <= 0;
  const locked = !running || timeUp || busy;
  const chosen = response?.kind === "choice" ? response.choice : (result?.response?.kind === "choice" ? result.response.choice : null);
  const typed = response?.kind === "value" ? response.value : result?.response?.kind === "value" ? result.response.value : "";

  return (
    <section aria-labelledby={`${id}-n`} className="assess-question border-t border-hairline py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 id={`${id}-n`} className="font-mono text-mono-label text-ink-faint uppercase">
          Question {number} · {view.from}
        </h3>
        {result ? (
          result.right ? (
            <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-success uppercase">
              <Check size={14} /> Right
            </p>
          ) : (
            <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-error uppercase">
              <Cross size={14} /> Not right
            </p>
          )
        ) : running ? (
          <p className={`inline-flex items-center gap-1.5 font-mono text-mono tabular-nums ${left !== null && left < 10_000 ? "text-warning" : "text-ink"}`}>
            <Clock size={14} />
            <span className="sr-only">Seconds left: </span>
            {seconds(left ?? 0)}
          </p>
        ) : (
          <p className="inline-flex items-center gap-1.5 font-mono text-mono-label text-ink-faint uppercase">
            <Clock size={14} /> {view.seconds} seconds
          </p>
        )}
      </div>

      {view.state === "covered" ? (
        <div className="mt-4">
          <p className="max-w-measure text-small text-ink-secondary">
            Hidden until you press Start. The {view.seconds}-second clock starts the moment it appears.
          </p>
          <div className="mt-5">
            <Button variant="primary" onClick={start} disabled={busy || blocked}>
              {busy ? "Starting…" : "Start"}
            </Button>
          </div>
        </div>
      ) : q ? (
        <>
          <div className="reading-body assess-prose mt-3" dangerouslySetInnerHTML={{ __html: q.html }} />
          <form
            className="mt-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (running && !timeUp) handIn();
            }}
          >
            {q.type === "choice" ? (
              <fieldset disabled={locked}>
                <legend className="sr-only">Choose one answer</legend>
                <ul className="assess-options">
                  {q.options.map((html, i) => {
                    const isChosen = chosen === i;
                    const state = result ? (i === result.rightOption ? "right" : isChosen ? "wrong" : "") : "";
                    return (
                      <li key={i}>
                        <label className="assess-option" data-chosen={isChosen || undefined} data-state={state || undefined}>
                          <input type="radio" name={`${id}-o`} checked={isChosen} onChange={() => set({ kind: "choice", choice: i })} />
                          <span className="assess-option-text" dangerouslySetInnerHTML={{ __html: html }} />
                          {state === "right" ? <span className="sr-only"> (the right answer)</span> : null}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            ) : (
              <label className="block">
                <span className="sr-only">Your answer to question {number}</span>
                <input
                  ref={box}
                  className={inputClass}
                  value={typed}
                  onChange={(e) => set({ kind: "value", value: e.target.value })}
                  disabled={locked}
                  autoComplete="off"
                  spellCheck={false}
                  inputMode={q.type === "number" ? "decimal" : "text"}
                />
                {!result ? <span className="mt-2 block text-small text-ink-faint">{HINTS[q.type]}</span> : null}
              </label>
            )}
            {running ? (
              <div className="mt-5">
                <Button type="submit" variant="primary" disabled={busy || timeUp}>
                  {timeUp ? "Time is up. Marking…" : busy ? "Marking…" : "Hand in"}
                </Button>
              </div>
            ) : null}
          </form>
        </>
      ) : null}

      {problem ? (
        <p role="alert" className="mt-4 flex gap-2 text-small text-error">
          <Alert className="mt-0.5 shrink-0" />
          {problem}
        </p>
      ) : null}

      {result ? (
        <div className="mt-6 border-l border-hairline pl-4">
          {!result.right && result.answers.length ? (
            <p className="text-small text-ink-secondary">
              {result.answers.length > 1 ? "Accepted answers: " : "The answer: "}
              {result.answers.map((html, i) => (
                <span key={i}>
                  {i ? ", " : ""}
                  <span className="text-ink" dangerouslySetInnerHTML={{ __html: html }} />
                </span>
              ))}
            </p>
          ) : null}
          {!result.response ? <p className="mt-2 text-small text-ink-secondary">No answer was handed in before the time ran out.</p> : null}
          <details className="assess-details mt-4" open={!result.right}>
            <summary className="font-mono text-mono-label text-link uppercase">Worked answer</summary>
            <div className="reading-body assess-prose assess-small mt-3" dangerouslySetInnerHTML={{ __html: result.why }} />
          </details>
        </div>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {running && left !== null && seconds(left) === 10 ? "10 seconds left." : timeUp ? "Time is up." : ""}
      </span>
    </section>
  );
}
