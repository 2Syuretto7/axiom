"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { Cross } from "@/components/ui/Icons";
import { conversationFor, type Message, type Scope } from "./conversation";
import { AttachMenu, CameraView, CropEditor, PhotoViewer, Tray, usePhotoInputs } from "./PhotoParts";
import { MAX_PHOTOS, PHOTO_WORDS, trayPhoto, type TrayPhoto } from "./photos";
import { Reveal } from "./Reveal";
import { TUTOR_PANEL_ID, TUTOR_TAB_ID } from "./TutorTab";
import { useTutor, type Active } from "./TutorContext";

// The panel: a right-hand column on a laptop, a bottom sheet on a phone or tablet. Its seven
// parts, top to bottom: header, mode line, aside, conversation, status, notice, composer.

type Typesetter = { markdown: (md: string) => string; transcript: (t: string, q?: string) => string };
let typesetter: Typesetter | null = null;
let typesetterLoading: Promise<Typesetter | null> | null = null;

/** The browser's typesetter loads only when the panel first opens. */
function loadTypesetter() {
  typesetterLoading ??= Promise.all([import("@/lib/tutor/render"), import("katex/contrib/copy-tex")])
    .then(([m]) => {
      typesetter = { markdown: m.renderMarkdown, transcript: m.renderTranscript };
      return typesetter;
    })
    .catch(() => null);
  return typesetterLoading;
}

function useTypesetter() {
  const [t, setT] = useState<Typesetter | null>(typesetter);
  useEffect(() => {
    if (!t) loadTypesetter().then(setT);
  }, [t]);
  return t;
}

function useReducedMotion() {
  return useSyncExternalStore(
    (fn) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", fn);
      return () => mq.removeEventListener("change", fn);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

const HINT_TAGS = ["", "Hint · Nudge", "Hint · Strategy", "Hint · Step"];

function modeLine(active: Active, solved: boolean) {
  if (active.scope.kind === "lesson") return "Ask about anything in this lesson.";
  const where = active.label ? `${active.label}. ` : "";
  if (active.scope.questionId.startsWith("sol-")) return `${where}Ask anything about it.`;
  if (solved) return `${where}Solved. Ask anything about it.`;
  return `${where}Hints only, never the answer, until you solve it.`;
}

// A coarse pointer means a phone or tablet, whose keyboard is on screen.
const COARSE = "(pointer: coarse)";
const isCoarse = () => window.matchMedia(COARSE).matches;
const subscribeCoarse = (onChange: () => void) => {
  const mq = window.matchMedia(COARSE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const ownId = () => `own-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;

export function TutorPanel({ active }: { active: Active }) {
  const { setOpen, justOpened, focusToken, setActive } = useTutor();
  const conv = conversationFor(active.scope);
  const state = useSyncExternalStore(conv.subscribe, conv.getState, conv.getState);
  const t = useTypesetter();
  const still = useReducedMotion();
  const box = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [tray, setTray] = useState<TrayPhoto[]>([]);
  const [overlay, setOverlay] = useState<
    { kind: "crop"; index: number } | { kind: "camera"; replace: number | null } | { kind: "view"; url: string } | null
  >(null);
  const [trayNotice, setTrayNotice] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string> | null>(null);
  const following = useRef(true);
  const revealWaiters = useRef<(() => void)[]>([]);

  const isQuestion = active.scope.kind === "question";
  const hintMode = isQuestion && !state.solved;

  // The messages already there when the panel mounts take no entrance.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- recorded once, when loaded
    if (seen === null && state.loaded) setSeen(new Set(state.messages.map((m) => m.key)));
  }, [seen, state.loaded, state.messages]);

  useEffect(() => {
    conv.load();
  }, [conv]);

  // The conversation tells the panel's reveal when it may swap in the saved reply.
  useEffect(
    () =>
      conv.attachReveal(() => {
        // Nothing to reveal when the reply has no text.
        const reply = conv.getState().messages.findLast((m) => m.role === "tutor" && m.html === null);
        if (!reply?.source) return Promise.resolve();
        return new Promise<void>((resolve) => revealWaiters.current.push(resolve));
      }),
    [conv],
  );

  // Put text back after a failed send.
  useEffect(() => {
    const restore = conv.takeRestore();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the conversation hands the text back once
    if (restore !== null) setText(restore);
  }, [state.restore, conv]);

  // Opening from the tab or a question puts the cursor in the message box.
  useEffect(() => {
    if (focusToken > 0) box.current?.focus({ preventScroll: true });
  }, [focusToken]);

  // A conversation opens at its end; while a reply comes in, the list glides down with it.
  useEffect(() => {
    const el = list.current;
    if (el && state.loaded) el.scrollTop = el.scrollHeight;
  }, [state.loaded]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const onScroll = () => {
      following.current = el.scrollHeight - el.scrollTop - el.clientHeight <= 48;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const lastFrame = useRef(0);
  const follow = useCallback(() => {
    const el = list.current;
    if (!el || !following.current) return;
    const target = el.scrollHeight - el.clientHeight;
    const now = performance.now();
    const dt = Math.min(0.05, (now - (lastFrame.current || now)) / 1000);
    lastFrame.current = now;
    if (still) {
      el.scrollTop = target;
      return;
    }
    const gap = target - el.scrollTop;
    if (gap <= 0) return;
    el.scrollTop += Math.max(1, gap * (1 - Math.exp(-dt / 0.1)));
  }, [still]);

  useEffect(() => {
    // New messages (sent or received) are followed to the end.
    const el = list.current;
    if (el && following.current) requestAnimationFrame(() => (el.scrollTop = el.scrollHeight));
  }, [state.messages.length]);

  const close = () => {
    setOpen(false);
    document.getElementById(TUTOR_TAB_ID)?.focus();
  };

  // ---- sending

  const typesetMd = t?.markdown;
  const ask = async () => {
    if (state.busy) return;
    const message = text.trim();
    if (tray.length) {
      setText("");
      const result = await conv.sendPhotos(tray, message);
      if (result === "read") setTray([]);
      return;
    }
    if (!message) return;
    setText("");
    await conv.send({ message, typeset: typesetMd });
  };

  const addFiles = (files: File[], replace: number | null) => {
    setTrayNotice(null);
    if (replace !== null) {
      if (files[0]) setTray((tr) => tr.map((p, i) => (i === replace ? trayPhoto(files[0]) : p)));
      return;
    }
    setTray((tr) => {
      const room = MAX_PHOTOS - tr.length;
      if (files.length > room) setTrayNotice(PHOTO_WORDS.limit);
      return [...tr, ...files.slice(0, Math.max(0, room)).map((f) => trayPhoto(f))];
    });
  };
  const photoInputs = usePhotoInputs(addFiles);

  const takePhoto = (replace: number | null) => {
    if (replace === null && tray.length >= MAX_PHOTOS) {
      setTrayNotice(PHOTO_WORDS.limit);
      return;
    }
    if (photoInputs.touch()) photoInputs.openCameraInput(replace);
    else setOverlay({ kind: "camera", replace });
  };

  // ---- render pieces

  const label = (m: Message) =>
    m.role === "learner" ? "You" : m.kind === "reading" ? "Here is what I read" : "Tutor";

  const renderMessage = (m: Message) => {
    const fresh = seen !== null && !seen.has(m.key);
    const streaming = m.html === null && m.source !== null;
    return (
      <li key={m.key} className={`tutor-message ${fresh && !still ? "tutor-fade-in" : ""}`}>
        <p className="tutor-mono-label">{label(m)}</p>
        {m.photoUrls.length ? (
          <ul className="tutor-sent-photos" aria-label="Photos">
            {m.photoUrls.map((url, i) => (
              <li key={url}>
                <button type="button" className="tutor-thumb-open" onClick={() => setOverlay({ kind: "view", url })} aria-label={`Open photo ${i + 1}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a private photo behind sign-in */}
                  <img src={url} alt="" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {m.kind === "reading" && m.reading ? (
          <ReadingCard
            m={m}
            typeset={t}
            busy={state.busy}
            onEdit={(editing) => conv.setReadingState(m.key, editing ? "editing" : "waiting")}
            onConfirm={(value) => conv.confirmReading(m.key, value)}
          />
        ) : streaming ? (
          m.source === "" ? (
            <p className="tutor-status-word">{state.status ?? "Thinking"}…</p>
          ) : (
            <Reveal
              source={m.source ?? ""}
              complete={m.complete}
              typeset={typesetMd ?? null}
              reducedMotion={still}
              onProgress={follow}
              onFinished={() => {
                revealWaiters.current.splice(0).forEach((r) => r());
              }}
            />
          )
        ) : (
          <div
            className={`tutor-body ${m.role === "learner" ? "text-ink-secondary" : "text-ink"} ${m.kind === "retake" ? "" : ""}`}
            dangerouslySetInnerHTML={{ __html: m.html ?? "" }}
          />
        )}
        {m.kind === "retake" && m.retake?.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {m.retake.map((n) => (
              <Button key={n} size="small" onClick={() => takePhoto(n - 1 < tray.length ? n - 1 : null)}>
                Take photo {n} again
              </Button>
            ))}
          </div>
        ) : null}
        {m.html !== null && m.hintLevel && m.hintLevel > 0 ? (
          <div className={`tutor-tag-wrap ${fresh && !still ? "tutor-tag-open" : ""}`}>
            <div>
              <p className="tutor-mono-label mt-2">{HINT_TAGS[m.hintLevel]}</p>
            </div>
          </div>
        ) : null}
      </li>
    );
  };

  const touchKeyboard = useSyncExternalStore(subscribeCoarse, isCoarse, () => false);
  const canAsk = !state.busy && (text.trim().length > 0 || tray.length > 0);
  const empty = hintMode ? "Say where you are stuck, or ask whether you are close." : "Ask a question.";

  return (
    <div
      ref={panel}
      id={TUTOR_PANEL_ID}
      role="dialog"
      aria-modal="false"
      aria-labelledby="tutor-heading"
      className={`tutor-panel ${justOpened && !still ? "tutor-enter" : ""}`}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) {
          e.preventDefault();
          close();
        }
      }}
    >
      <header className="tutor-header">
        <h2 id="tutor-heading" className="font-mono text-mono-section text-ink uppercase">
          Tutor
        </h2>
        <button type="button" className="tutor-close" onClick={close}>
          <Cross size={16} />
          <span className="sr-only">Close the tutor</span>
        </button>
      </header>

      <p className="tutor-mode-line">{modeLine(active, state.solved)}</p>

      <div className="tutor-aside">
        {isQuestion ? (
          <button type="button" className="tutor-text-button" onClick={() => setActive({ scope: { kind: "lesson", lessonId: active.scope.lessonId }, label: null })}>
            Talk about the lesson instead
          </button>
        ) : null}
        <button
          type="button"
          className="tutor-text-button"
          onClick={() =>
            setActive({ scope: { kind: "question", lessonId: active.scope.lessonId, questionId: ownId() }, label: "Your own question" }, { open: true })
          }
        >
          New question
        </button>
      </div>

      <div ref={list} className="tutor-conversation" tabIndex={0} aria-label="Conversation">
        {!state.loaded ? (
          <p className="text-small text-ink-faint">Loading the conversation…</p>
        ) : state.messages.length === 0 ? (
          <p className="text-small text-ink-faint">{empty}</p>
        ) : (
          <ol aria-label="Conversation" className="tutor-list">
            {state.messages.map(renderMessage)}
          </ol>
        )}
      </div>

      <p role="status" className="sr-only">
        {state.status ? `${state.status}…` : state.replied > 0 ? "The tutor replied." : ""}
      </p>

      {state.notice || trayNotice ? (
        <p role="alert" className="tutor-notice">
          {state.notice ?? trayNotice}
        </p>
      ) : null}

      <form
        className="tutor-composer"
        onSubmit={(e) => {
          e.preventDefault();
          if (canAsk) ask();
        }}
      >
        {photoInputs.inputs}
        <Tray
          photos={tray}
          onOpen={(index) => setOverlay({ kind: "crop", index })}
          onRemove={(index) => {
            setTrayNotice(null);
            setTray((tr) => tr.filter((_, i) => i !== index));
          }}
        />
        <label htmlFor="tutor-box" className="sr-only">
          Your message to the tutor
        </label>
        <textarea
          id="tutor-box"
          ref={box}
          rows={2}
          maxLength={2000}
          value={text}
          placeholder={hintMode ? "Where are you stuck?" : "Ask the tutor"}
          className="tutor-box"
          onChange={(e) => {
            setText(e.target.value);
            if (state.notice) conv.clearNotice();
          }}
          enterKeyHint={touchKeyboard ? "enter" : "send"}
          onKeyDown={(e) => {
            // On a phone or tablet's on-screen keyboard Enter adds a new line; Ask sends.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && !touchKeyboard) {
              e.preventDefault();
              if (canAsk) ask();
            }
          }}
        />
        <div className="flex items-center gap-3">
          <AttachMenu onTake={() => takePhoto(null)} onChoose={() => photoInputs.openGallery()} disabled={state.busy} />
          <p className="flex-1 font-mono text-mono-label text-ink-faint uppercase">Maths between $ signs</p>
          <Button type="submit" variant="primary" size="small" chevron={false} disabled={!canAsk}>
            Ask
          </Button>
        </div>
      </form>

      {overlay?.kind === "crop" && tray[overlay.index] ? (
        <CropEditor
          photo={tray[overlay.index]}
          onCancel={() => setOverlay(null)}
          onDone={(crop, turns) => {
            const index = overlay.index;
            setTray((tr) => tr.map((p, i) => (i === index ? { ...p, crop, turns } : p)));
            setOverlay(null);
          }}
        />
      ) : null}
      {overlay?.kind === "camera" ? (
        <CameraView
          onCancel={() => setOverlay(null)}
          onUnavailable={() => {
            const replace = overlay.replace;
            setOverlay(null);
            photoInputs.openFilePicker(replace);
          }}
          onCapture={(blob) => {
            addFiles([new File([blob], "camera.jpg", { type: "image/jpeg" })], overlay.replace);
            setOverlay(null);
          }}
        />
      ) : null}
      {overlay?.kind === "view" ? <PhotoViewer url={overlay.url} onClose={() => setOverlay(null)} /> : null}
    </div>
  );
}

/** The transcript card: what the tutor read, with Looks right and Fix a line. */
function ReadingCard({
  m,
  typeset,
  busy,
  onEdit,
  onConfirm,
}: {
  m: Message;
  typeset: Typesetter | null;
  busy: boolean;
  onEdit: (editing: boolean) => void;
  onConfirm: (text: string) => void;
}) {
  const reading = m.reading!;
  const [draft, setDraft] = useState(reading.transcript);
  const editing = reading.state === "editing";
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing) area.current?.focus();
  }, [editing]);

  if (editing) {
    return (
      <div>
        <label htmlFor={`${m.key}-fix`} className="sr-only">
          The transcript, one numbered line per line
        </label>
        <textarea
          id={`${m.key}-fix`}
          ref={area}
          className="tutor-box min-h-40 font-mono"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={Math.min(12, draft.split("\n").length + 1)}
        />
        <div className="mt-3 flex gap-2">
          <Button variant="primary" size="small" chevron={false} disabled={busy} onClick={() => onConfirm(draft)}>
            Done
          </Button>
          <Button
            size="small"
            onClick={() => {
              setDraft(reading.transcript);
              onEdit(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div>
      {typeset ? (
        <div className="tutor-body" dangerouslySetInnerHTML={{ __html: typeset.transcript(reading.transcript, reading.question) }} />
      ) : (
        <pre className="tutor-body whitespace-pre-wrap">{reading.transcript}</pre>
      )}
      <div className="mt-3 flex gap-2">
        <Button variant="primary" size="small" chevron={false} disabled={busy} onClick={() => onConfirm(reading.transcript)}>
          Looks right
        </Button>
        <Button size="small" disabled={busy} onClick={() => onEdit(true)}>
          Fix a line
        </Button>
      </div>
    </div>
  );
}

export type { Scope };
