"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Icons";
import { call, type Answer, type ExamAnswerView, type ExamView, type Marked } from "./api";
import { forgetProgress } from "./progress";
import { answered, QuestionCard } from "./QuestionCard";

// A course exam, sat like a university paper: a fixed time, every answer saved as it is
// written, handed in by the learner or by the clock. Only then are the solutions shown;
// written answers are marked by the examiner, one request each, so a long proof never holds
// up the rest.

type Summary = {
  exam: { title: string; minutes: number; marks: number; pass: number; questions: number; written: number; intro: string };
  open: string | null;
  attempts: { id: string; startedAt: string; submittedAt: string | null; score: number | null; maxScore: number | null; passed: boolean | null }[];
};

type Save = "saved" | "saving" | "error";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

function clock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

function Problem({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p role="alert" className="mt-4 flex gap-2 text-small text-error">
      <Alert className="mt-0.5 shrink-0" />
      {text}
    </p>
  );
}

export function ExamRunner({ course }: { course: string }) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [view, setView] = useState<ExamView | null>(null);
  const [offset, setOffset] = useState(0);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await call<Summary>(`/api/assess/exam?course=${encodeURIComponent(course)}`));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The exam could not be loaded.");
    }
  }, [course]);

  useEffect(() => {
    // Loading the record once on arrival is the point of this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSummary();
  }, [loadSummary]);

  const open = useCallback(async (id: string) => {
    setProblem("");
    try {
      const r = await call<{ attempt: ExamView; now: string }>(`/api/assess/exam/${id}`);
      setOffset(new Date(r.now).getTime() - Date.now());
      setView(r.attempt);
      window.scrollTo({ top: 0 });
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "This attempt could not be loaded.");
    }
  }, []);

  async function start() {
    setBusy(true);
    setProblem("");
    try {
      const r = await call<{ id: string }>("/api/assess/exam", { body: { course } });
      await open(r.id);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The exam could not be started.");
    } finally {
      setBusy(false);
    }
  }

  function back() {
    setView(null);
    forgetProgress(course);
    loadSummary();
  }

  if (view && view.submittedAt === null) {
    return <Sitting view={view} offset={offset} onClosed={(v) => setView(v)} />;
  }
  if (view) return <Results view={view} onView={setView} onBack={back} />;

  if (!summary) {
    return (
      <div>
        <p className="text-ink-secondary">{problem ? "" : "Loading…"}</p>
        <Problem text={problem} />
      </div>
    );
  }

  const { exam } = summary;
  return (
    <div>
      <dl className="grid max-w-reading grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        <dt className="text-ink-secondary">Time</dt>
        <dd className="font-mono text-ink">
          {Math.floor(exam.minutes / 60) ? `${Math.floor(exam.minutes / 60)} h ` : ""}
          {exam.minutes % 60 ? `${exam.minutes % 60} min` : ""}
        </dd>
        <dt className="text-ink-secondary">Questions</dt>
        <dd className="font-mono text-ink">
          {exam.questions} ({exam.written} written)
        </dd>
        <dt className="text-ink-secondary">Marks</dt>
        <dd className="font-mono text-ink">{exam.marks}</dd>
        <dt className="text-ink-secondary">Pass mark</dt>
        <dd className="font-mono text-ink">{exam.pass}</dd>
      </dl>
      {exam.intro ? <div className="reading-body assess-prose mt-8 max-w-reading" dangerouslySetInnerHTML={{ __html: exam.intro }} /> : null}
      <div className="mt-8 max-w-reading border-l border-hairline pl-4 text-small text-ink-secondary">
        <p>
          The clock starts when you press Start and keeps running if you close the page. Every answer is saved as you write it, so
          you can come back to it on this or another device. When the time is up the exam is handed in with what you have saved.
        </p>
        <p className="mt-3">
          Solutions stay hidden until you hand in. Short answers are marked at once; written answers are marked by the examiner
          from your typing or your photos, which takes a minute or two each.
        </p>
      </div>
      <div className="mt-8">
        <Button variant="primary" onClick={() => (summary.open ? open(summary.open) : start())} disabled={busy}>
          {summary.open ? "Return to the exam in progress" : busy ? "Starting…" : "Start the exam"}
        </Button>
      </div>
      <Problem text={problem} />

      {summary.attempts.length ? (
        <section aria-labelledby="past" className="mt-12">
          <h2 id="past" className="font-mono text-mono-section font-medium text-ink-faint uppercase">
            Past attempts
          </h2>
          <ul className="mt-4 max-w-reading border-t border-hairline">
            {summary.attempts.map((a) => (
              <li key={a.id} className="border-b border-hairline">
                <button
                  type="button"
                  onClick={() => open(a.id)}
                  className="-mx-3 flex min-h-14 w-[calc(100%+1.5rem)] items-center gap-4 px-3 py-3 text-left hover:bg-raised"
                >
                  <span className="min-w-0 flex-1 text-ink">{when(a.startedAt)}</span>
                  <span className="font-mono text-mono text-ink-secondary">
                    {a.score === null ? "Being marked" : `${a.score} of ${a.maxScore}`}
                  </span>
                  <span className="w-20 shrink-0 font-mono text-mono-label uppercase">
                    {a.passed === null ? "" : a.passed ? <span className="text-success">Passed</span> : <span className="text-ink-faint">Not passed</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function Sitting({ view, offset, onClosed }: { view: ExamView; offset: number; onClosed: (v: ExamView) => void }) {
  const [answers, setAnswers] = useState<Record<string, Answer>>(() =>
    Object.fromEntries(view.answers.filter((a) => a.response).map((a) => [a.question.id, a.response!])),
  );
  const [saves, setSaves] = useState<Record<string, Save>>({});
  const [now, setNow] = useState(() => Date.now() + offset);
  const [confirm, setConfirm] = useState(false);
  const [handing, setHanding] = useState(false);
  const [problem, setProblem] = useState("");
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const latest = useRef(answers);
  const handedIn = useRef(false);
  useEffect(() => {
    latest.current = answers;
  });

  const deadline = new Date(view.deadlineAt).getTime();
  const left = deadline - now;

  const save = useCallback(
    async (questionId: string) => {
      timers.current.delete(questionId);
      setSaves((s) => ({ ...s, [questionId]: "saving" }));
      try {
        await call(`/api/assess/exam/${view.id}`, { method: "PUT", body: { questionId, response: latest.current[questionId] ?? null } });
        setSaves((s) => ({ ...s, [questionId]: "saved" }));
      } catch {
        setSaves((s) => ({ ...s, [questionId]: "error" }));
      }
    },
    [view.id],
  );

  function change(questionId: string, a: Answer) {
    setAnswers((all) => ({ ...all, [questionId]: a }));
    setSaves((s) => ({ ...s, [questionId]: "saving" }));
    const t = timers.current.get(questionId);
    if (t) clearTimeout(t);
    // Photos are saved at once; typing waits for a pause.
    timers.current.set(questionId, setTimeout(() => save(questionId), a.kind === "written" || a.kind === "value" ? 1000 : 200));
  }

  const handIn = useCallback(async () => {
    if (handedIn.current) return;
    handedIn.current = true;
    setHanding(true);
    setProblem("");
    for (const t of timers.current.values()) clearTimeout(t);
    timers.current.clear();
    try {
      const r = await call<{ attempt: ExamView }>(`/api/assess/exam/${view.id}`, { body: { responses: latest.current } });
      onClosed(r.attempt);
      window.scrollTo({ top: 0 });
    } catch (error) {
      handedIn.current = false;
      setHanding(false);
      setProblem(error instanceof Error ? error.message : "The exam could not be handed in. Try again.");
    }
  }, [view.id, onClosed]);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(tick);
  }, [offset]);

  useEffect(() => {
    if (left <= 0 && !handedIn.current) handIn();
  }, [left, handIn]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (timers.current.size) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const unsaved = Object.values(saves).filter((s) => s !== "saved").length;
  const errors = Object.values(saves).filter((s) => s === "error").length;
  const blank = view.answers.filter((a) => !answered(answers[a.question.id])).length;
  const minutesLeft = Math.ceil(left / 60_000);
  const announce = minutesLeft === 30 || minutesLeft === 10 || minutesLeft === 5 || minutesLeft === 1 ? `${minutesLeft} ${minutesLeft === 1 ? "minute" : "minutes"} left.` : "";

  return (
    <div>
      <div className="assess-clock sticky top-topbar z-10 -mx-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-hairline bg-canvas px-4 py-3 sm:-mx-8 sm:px-8">
        <p className="font-mono text-mono-label text-ink-faint uppercase">{view.title}</p>
        <p className={`font-mono text-mono tabular-nums ${left < 10 * 60_000 ? "text-warning" : "text-ink"}`}>
          <span className="sr-only">Time left: </span>
          {clock(left)}
        </p>
        <p className="font-mono text-mono-label text-ink-faint uppercase">
          {errors ? <span className="text-error">Not saved, retrying on your next change</span> : unsaved ? "Saving…" : "All saved"}
        </p>
        <span className="sr-only" aria-live="polite">
          {announce}
        </span>
      </div>

      {view.answers.map((a, i) => (
        <QuestionCard
          key={a.question.id}
          question={a.question}
          number={i + 1}
          answer={answers[a.question.id]}
          onChange={(x) => change(a.question.id, x)}
          disabled={handing}
          photos={
            a.question.type === "written"
              ? {
                  upload: async (file) => {
                    const form = new FormData();
                    form.set("attempt", view.id);
                    form.set("question", a.question.id);
                    form.set("photo", file, "working.jpg");
                    return (await call<{ id: string }>("/api/assess/photo", { form })).id;
                  },
                  url: (id) => `/api/assess/photo/${id}`,
                }
              : undefined
          }
        />
      ))}

      <div className="border-t border-hairline pt-8">
        <p className="text-small text-ink-secondary">
          {blank ? `${blank} of ${view.answers.length} questions have no answer yet.` : "Every question has an answer."} Once handed in, the
          answers can’t be changed.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          {confirm ? (
            <>
              <Button variant="primary" onClick={handIn} disabled={handing}>
                {handing ? "Handing in…" : "Yes, hand it in"}
              </Button>
              <Button onClick={() => setConfirm(false)} disabled={handing}>
                Keep working
              </Button>
            </>
          ) : (
            <Button variant="primary" onClick={() => setConfirm(true)}>
              Hand in the exam
            </Button>
          )}
        </div>
        <Problem text={problem} />
      </div>
    </div>
  );
}

function toMarked(a: ExamAnswerView): Marked | null {
  if (!a.key) return null;
  return {
    right: a.right,
    key: a.key,
    marks: a.marks,
    outOf: a.question.marks,
    status: a.status,
    feedback: a.feedback,
    reading: a.reading,
  };
}

function Results({ view, onView, onBack }: { view: ExamView; onView: (v: ExamView) => void; onBack: () => void }) {
  const [problem, setProblem] = useState("");
  const asked = useRef(new Set<string>());
  const inflight = useRef(0);

  const mark = useCallback(
    async (questionId: string) => {
      asked.current.add(questionId);
      inflight.current += 1;
      try {
        const r = await call<{ attempt: ExamView }>(`/api/assess/exam/${view.id}/mark`, { body: { questionId } });
        onView(r.attempt);
        setProblem("");
      } catch (error) {
        setProblem(error instanceof Error ? error.message : "A written answer could not be marked. Try again.");
      } finally {
        inflight.current -= 1;
      }
      // Answers are marked side by side; once the last returns, read the whole attempt afresh.
      if (inflight.current === 0) {
        try {
          onView((await call<{ attempt: ExamView }>(`/api/assess/exam/${view.id}`)).attempt);
        } catch {}
      }
    },
    [view.id, onView],
  );

  useEffect(() => {
    for (const a of view.answers) {
      if ((a.status === "pending" || a.status === "marking") && !asked.current.has(a.question.id)) mark(a.question.id);
    }
  }, [view, mark]);

  const waiting = view.answers.filter((a) => a.status === "pending" || a.status === "marking").length;
  const failed = view.answers.filter((a) => a.status === "failed");
  const instant = view.answers.reduce((s, a) => s + (a.status === "marked" ? (a.marks ?? 0) : 0), 0);
  const done = view.score !== null && !waiting && !failed.length;

  return (
    <div>
      <div className="border-t border-hairline py-8" role="status">
        <p className="font-mono text-mono-label text-ink-faint uppercase">Handed in {when(view.submittedAt!)}</p>
        {done ? (
          <>
            <p className="mt-3 text-h4">
              {view.score} of {view.maxScore}
            </p>
            <p className="mt-3 max-w-measure text-ink-secondary">
              {view.passed
                ? `Passed: the pass mark is ${view.pass}. The solutions and the examiner’s feedback are below.`
                : `Not passed: the pass mark is ${view.pass}. Work through the solutions and feedback below, revisit the units they point to, and sit the exam again when you are ready.`}
            </p>
          </>
        ) : (
          <>
            <p className="mt-3 text-h4">
              {instant} of {view.maxScore} so far
            </p>
            <p className="mt-3 max-w-measure text-ink-secondary">
              {waiting
                ? `The examiner is marking ${waiting} written ${waiting === 1 ? "answer" : "answers"}. Keep this page open; it fills in as each is marked.`
                : `${failed.length} written ${failed.length === 1 ? "answer" : "answers"} could not be marked yet.`}
            </p>
            {failed.length && !waiting ? (
              <div className="mt-5">
                <Button
                  variant="primary"
                  onClick={() => {
                    for (const a of failed) {
                      asked.current.delete(a.question.id);
                      mark(a.question.id);
                    }
                  }}
                >
                  Mark again
                </Button>
              </div>
            ) : null}
          </>
        )}
        <Problem text={problem} />
        <div className="mt-6">
          <Button onClick={onBack}>All attempts</Button>
        </div>
      </div>

      {view.answers.map((a, i) => (
        <QuestionCard
          key={a.question.id}
          question={a.question}
          number={i + 1}
          answer={a.response ?? undefined}
          onChange={() => {}}
          marked={toMarked(a)}
          disabled
          photos={a.question.type === "written" ? { upload: async () => "", url: (id) => `/api/assess/photo/${id}` } : undefined}
        />
      ))}
    </div>
  );
}
