// One conversation per place, kept outside React, so a reply still coming when the learner
// turns away is kept and a panel that comes back to that place takes it up where it is.

import { MAX_PHOTOS, prepare, type TrayPhoto } from "./photos";

export type Scope = { kind: "lesson"; lessonId: string } | { kind: "question"; lessonId: string; questionId: string };

export const placeKey = (s: Scope) => (s.kind === "lesson" ? s.lessonId : `${s.lessonId}#${s.questionId}`);

export type Reading = {
  transcriptId: string;
  transcript: string;
  question: string;
  state: "waiting" | "editing" | "sent";
};

export type Message = {
  key: string;
  role: "learner" | "tutor";
  kind: "message" | "transcript" | "retake" | "solution_request" | "reading";
  /** Typeset HTML, from the server. */
  html: string | null;
  /** Markdown as it streams in (a reply still being revealed). */
  source: string | null;
  complete: boolean;
  hintLevel: number | null;
  photoUrls: string[];
  fresh: boolean;
  /** Photos to take again, by number (a retake request). */
  retake?: number[];
  reading?: Reading;
};

export type State = {
  loaded: boolean;
  loadFailed: boolean;
  messages: Message[];
  busy: boolean;
  status: string | null;
  notice: string | null;
  solved: boolean;
  solutionShown: boolean;
  /** Text to put back in the box after a failure. */
  restore: string | null;
  replied: number;
};

type Listener = () => void;

const photoUrl = (id: string) => `/api/tutor/photo/${id}`;

let keySeed = 0;
const newKey = (p: string) => `${p}-${Date.now().toString(36)}-${(keySeed += 1)}`;

const ERRORS = {
  cutOff: "The reply was cut off. Ask again.",
  unreachable: "The tutor could not be reached. Try again.",
};

export const STATUS = {
  thinking: "Thinking",
  hint: "Working it through, then checking the hint gives nothing away",
  reading: "Reading your photos",
};

export class Conversation {
  state: State = {
    loaded: false,
    loadFailed: false,
    messages: [],
    busy: false,
    status: null,
    notice: null,
    solved: false,
    solutionShown: false,
    restore: null,
    replied: 0,
  };
  private listeners = new Set<Listener>();
  /** Resolves once the reveal of the current reply has finished (given by the panel). */
  private revealDone: (() => Promise<void>) | null = null;

  attachReveal(fn: () => Promise<void>) {
    this.revealDone = fn;
    return () => {
      if (this.revealDone === fn) this.revealDone = null;
    };
  }

  constructor(readonly scope: Scope) {}

  subscribe = (fn: Listener) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  getState = () => this.state;

  private set(patch: Partial<State>) {
    this.state = { ...this.state, ...patch };
    for (const fn of this.listeners) fn();
  }

  private setMessages(fn: (m: Message[]) => Message[]) {
    this.set({ messages: fn(this.state.messages) });
  }

  private loading: Promise<void> | null = null;

  load() {
    this.loading ??= (async () => {
      const params = new URLSearchParams({ lessonId: this.scope.lessonId });
      if (this.scope.kind === "question") params.set("questionId", this.scope.questionId);
      try {
        const res = await fetch(`/api/tutor/conversation?${params}`, { cache: "no-store" });
        const body = await res.json();
        if (!res.ok || !body.ok) throw new Error("load");
        const messages: Message[] = body.messages.map(
          (m: { id: string; role: Message["role"]; kind: Message["kind"]; html: string; photoIds: string[]; hintLevel: number | null }) => ({
            key: m.id,
            role: m.role,
            kind: m.kind,
            html: m.html,
            source: null,
            complete: true,
            hintLevel: m.hintLevel,
            photoUrls: m.photoIds.map(photoUrl),
            fresh: false,
          }),
        );
        // Messages sent while loading stay after the loaded ones.
        this.set({
          loaded: true,
          messages: [...messages, ...this.state.messages],
          solved: body.solved,
          solutionShown: body.solutionShown,
          notice: this.state.notice ?? body.notice,
        });
      } catch {
        this.loading = null;
        this.set({ loaded: true, loadFailed: true });
      }
    })();
    return this.loading;
  }

  /** Runs a turn: the learner's line at once, then the reply as it arrives. */
  async send(opts: {
    message: string;
    solution?: boolean;
    transcript?: { id: string; text: string };
    learnerKey?: string;
    typeset?: (md: string) => string;
  }) {
    if (this.state.busy) return;
    const { message, solution = false, transcript } = opts;
    if (!message.trim() && !solution && !transcript) return;
    const replyKey = newKey("reply");
    const learnerKey = opts.learnerKey ?? newKey("you");
    const typeset = opts.typeset;

    this.set({ busy: true, notice: null, status: STATUS.thinking, restore: null });
    if (!opts.learnerKey) {
      const shown = solution ? "Solution" : message;
      this.setMessages((m) => [
        ...m,
        {
          key: learnerKey,
          role: "learner",
          kind: solution ? "solution_request" : "message",
          html: typeset ? typeset(shown) : `<p>${escapeHtml(shown)}</p>`,
          source: null,
          complete: true,
          hintLevel: null,
          photoUrls: [],
          fresh: true,
        },
      ]);
    }
    this.setMessages((m) => [
      ...m,
      { key: replyKey, role: "tutor", kind: "message", html: null, source: "", complete: false, hintLevel: null, photoUrls: [], fresh: true },
    ]);

    const fail = (notice: string) => {
      this.setMessages((m) =>
        m.filter((x) => x.key !== replyKey && (transcript ? true : x.key !== learnerKey)),
      );
      this.set({ busy: false, status: null, notice, restore: transcript || solution ? null : message });
    };

    let res: Response;
    try {
      res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          scope: this.scope,
          message,
          work: null,
          ...(solution ? { solution: true } : {}),
          ...(transcript ? { transcriptId: transcript.id, transcript: transcript.text } : {}),
        }),
      });
    } catch {
      fail(ERRORS.unreachable);
      return;
    }
    if (!res.ok || !res.body) {
      let words = ERRORS.unreachable;
      try {
        words = (await res.json()).message ?? words;
      } catch {
        // keep the default
      }
      fail(words);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finished = false;
    let reply = "";
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, nl);
          buffer = buffer.slice(nl + 1);
          if (!line.trim()) continue;
          const event = JSON.parse(line);
          if (event.type === "mode") {
            this.set({ status: event.mode === "hint" ? STATUS.hint : STATUS.thinking });
          } else if (event.type === "text") {
            reply += event.text;
            this.setMessages((m) => m.map((x) => (x.key === replyKey ? { ...x, source: reply } : x)));
          } else if (event.type === "error") {
            finished = true;
            fail(event.message);
            return;
          } else if (event.type === "done") {
            finished = true;
            // The learner's line becomes the server's typeset copy.
            this.setMessages((m) =>
              m.map((x) =>
                x.key === learnerKey ? { ...x, kind: transcript ? "transcript" : x.kind, html: event.learnerHtml, reading: undefined } : x.key === replyKey ? { ...x, complete: true, source: reply } : x,
              ),
            );
            await this.waitForReveal();
            this.setMessages((m) =>
              m.map((x) => (x.key === replyKey ? { ...x, html: event.html, source: null, hintLevel: event.hintLevel } : x)),
            );
            this.set({
              busy: false,
              status: null,
              solved: event.solved,
              solutionShown: event.solutionShown,
              replied: this.state.replied + 1,
            });
          }
        }
      }
    } catch {
      // Falls through to the cut-off notice.
    }
    if (!finished) fail(ERRORS.cutOff);
  }

  private async waitForReveal() {
    const wait = this.revealDone?.() ?? Promise.resolve();
    const hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    if (hidden) return;
    await Promise.race([wait, new Promise((r) => setTimeout(r, 8000))]);
  }

  /** Photos first: read them, then show the transcript for the learner to confirm. */
  async sendPhotos(photos: TrayPhoto[], message: string): Promise<"read" | "retake" | "failed"> {
    if (this.state.busy) return "failed";
    const learnerKey = newKey("you");
    this.set({ busy: true, notice: null, status: STATUS.reading, restore: null });

    let blobs: Blob[];
    try {
      blobs = await Promise.all(photos.slice(0, MAX_PHOTOS).map(prepare));
    } catch (error) {
      this.set({ busy: false, status: null, notice: error instanceof Error ? error.message : ERRORS.unreachable });
      return "failed";
    }
    const form = new FormData();
    form.set("place", JSON.stringify(this.scope));
    form.set("message", message);
    blobs.forEach((b, i) => form.append("photos", b, `photo-${i + 1}.jpg`));

    const localUrls = blobs.map((b) => URL.createObjectURL(b));
    this.setMessages((m) => [
      ...m,
      {
        key: learnerKey,
        role: "learner",
        kind: "message",
        html: message ? `<p>${escapeHtml(message)}</p>` : "",
        source: null,
        complete: true,
        hintLevel: null,
        photoUrls: localUrls,
        fresh: true,
      },
    ]);

    let body: {
      message?: string;
      transcriptId: string | null;
      transcript: string | null;
      question: string;
      retake?: string;
      photos: { index: number; quality: string }[];
    };
    try {
      const res = await fetch("/api/tutor/read", { method: "POST", body: form });
      body = await res.json();
      if (!res.ok) {
        this.setMessages((m) => m.filter((x) => x.key !== learnerKey));
        this.set({ busy: false, status: null, notice: body.message ?? ERRORS.unreachable, restore: message });
        return "failed";
      }
    } catch {
      this.setMessages((m) => m.filter((x) => x.key !== learnerKey));
      this.set({ busy: false, status: null, notice: ERRORS.unreachable, restore: message });
      return "failed";
    }

    if (!body.transcriptId || body.transcript === null) {
      const retake = body.photos.filter((p) => p.quality !== "ok").map((p) => p.index);
      this.setMessages((m) => [
        ...m,
        {
          key: newKey("retake"),
          role: "tutor",
          kind: "retake",
          html: (body.retake ?? "").split("\n\n").map((p) => `<p>${escapeHtml(p)}</p>`).join(""),
          source: null,
          complete: true,
          hintLevel: null,
          photoUrls: [],
          fresh: true,
          retake,
        },
      ]);
      this.set({ busy: false, status: null, replied: this.state.replied + 1 });
      return "retake";
    }

    this.setMessages((m) => [
      ...m,
      {
        key: `${learnerKey}-reading`,
        role: "tutor",
        kind: "reading",
        html: null,
        source: null,
        complete: true,
        hintLevel: null,
        photoUrls: [],
        fresh: true,
        reading: { transcriptId: body.transcriptId!, transcript: body.transcript!, question: body.question, state: "waiting" },
      },
    ]);
    this.readingFor.set(`${learnerKey}-reading`, { learnerKey, message });
    this.set({ busy: false, status: null, replied: this.state.replied + 1 });
    return "read";
  }

  private readingFor = new Map<string, { learnerKey: string; message: string }>();

  setReadingState(readingKey: string, state: Reading["state"]) {
    this.setMessages((m) => m.map((x) => (x.key === readingKey && x.reading ? { ...x, reading: { ...x.reading, state } } : x)));
  }

  /** Looks right, or Done after a fix: the turn runs with the confirmed transcript. */
  async confirmReading(readingKey: string, text: string) {
    const meta = this.readingFor.get(readingKey);
    const msg = this.state.messages.find((m) => m.key === readingKey);
    if (!meta || !msg?.reading) return;
    this.setMessages((m) => m.filter((x) => x.key !== readingKey));
    await this.send({ message: meta.message, transcript: { id: msg.reading.transcriptId, text }, learnerKey: meta.learnerKey });
    if (this.state.notice) {
      // Failed: put the reading back for another try.
      this.setMessages((m) => {
        const i = m.findIndex((x) => x.key === meta.learnerKey);
        const copy = [...m];
        copy.splice(i + 1, 0, { ...msg, reading: { ...msg.reading!, transcript: text, state: "waiting" } });
        return copy;
      });
    }
  }

  clearNotice() {
    this.set({ notice: null });
  }

  takeRestore() {
    const r = this.state.restore;
    if (r !== null) this.set({ restore: null });
    return r;
  }
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const conversations = new Map<string, Conversation>();

export function conversationFor(scope: Scope): Conversation {
  const key = placeKey(scope);
  let c = conversations.get(key);
  if (!c) {
    c = new Conversation(scope);
    conversations.set(key, c);
  }
  return c;
}
