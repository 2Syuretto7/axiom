// The reveal: a reply is shown at a steady pace of its own, and the cut is moved so that the
// text shown reads as it will in the end. Pure functions, so they can be tested alone.

export const PACE = {
  lag: 0.3,
  slowest: 40,
  fastest: 1600,
  finishRate: 320,
  finishWithin: 2.2,
  easing: 0.12,
  longestFrame: 0.05,
};

export type PaceState = { shown: number; rate: number };

/** One frame of the pace: how many letters are shown after `dt` seconds. */
export function step(state: PaceState, arrived: number, complete: boolean, dtRaw: number): PaceState {
  const dt = Math.min(dtRaw, PACE.longestFrame);
  const waiting = Math.max(0, arrived - state.shown);
  let target = complete ? Math.max(PACE.finishRate, waiting / PACE.finishWithin) : waiting / PACE.lag;
  if (!complete && waiting > 0) target = Math.max(target, PACE.slowest);
  target = Math.min(target, PACE.fastest);
  const rate = state.rate + (target - state.rate) * (1 - Math.exp(-dt / PACE.easing));
  const shown = Math.min(arrived, state.shown + Math.max(rate, 10) * dt);
  return { shown, rate };
}

/** Where a closing mark for `open` at `from` sits in `text`, or -1. */
function closing(text: string, from: number, mark: string): number {
  for (let i = from; i <= text.length - mark.length; i++) {
    if (text[i] === "\\") {
      i++;
      continue;
    }
    if (text.startsWith(mark, i)) return i;
  }
  return -1;
}

/**
 * The text to show when `n` letters of `text` are revealed. `complete` says whether the whole
 * reply has arrived. The cut moves forward over a formula, link or escape it has reached (when
 * the rest has arrived), and back from anything whose meaning is not yet known.
 */
export function safeCut(text: string, n: number, complete: boolean): string {
  if (complete && n >= text.length) return text;
  let cut = Math.max(0, Math.min(text.length, Math.floor(n)));

  // Walk the text up to the cut, tracking constructs that must appear whole.
  let i = 0;
  let inFence = false;
  while (i < cut) {
    const lineStart = i === 0 || text[i - 1] === "\n";
    if (lineStart && text.startsWith("```", i)) {
      const eol = text.indexOf("\n", i);
      if (eol < 0 || eol >= cut) {
        // A fence's opening line appears once it is complete, with its first letter.
        if (eol < 0 || eol + 1 >= text.length) return finish(text.slice(0, i));
        if (!inFence) cut = Math.max(cut, eol + 2);
      }
      inFence = !inFence;
      i = eol < 0 ? text.length : eol + 1;
      continue;
    }
    if (inFence) {
      i++;
      continue;
    }
    const ch = text[i];
    if (ch === "\\") {
      // A backslash shows with what it escapes.
      if (i + 1 >= text.length) return finish(text.slice(0, i));
      if (i + 1 >= cut) cut = i + 2;
      i += 2;
      continue;
    }
    if (ch === "$") {
      const display = text.startsWith("$$", i);
      const mark = display ? "$$" : "$";
      const end = closing(text, i + mark.length, mark);
      if (end < 0) {
        // Not closed yet: hold the cut before it.
        return finish(text.slice(0, i));
      }
      if (end + mark.length > cut) cut = end + mark.length;
      i = end + mark.length;
      continue;
    }
    if (ch === "`") {
      const end = closing(text, i + 1, "`");
      if (end < 0) {
        if (complete) {
          i++;
          continue;
        }
        return finish(text.slice(0, i));
      }
      i = end + 1;
      if (end >= cut) {
        // Inline code cut short is closed early.
        return finish(`${text.slice(0, cut)}\``);
      }
      continue;
    }
    if (ch === "[" || ch === "<" || (ch === "!" && text[i + 1] === "[")) {
      // A link, image or autolink appears whole once the reveal reaches it.
      const start = ch === "!" ? i + 1 : i;
      const end = ch === "<" ? text.indexOf(">", i) : linkEnd(text, start);
      if (end === -2) {
        i++;
        continue;
      }
      if (end < 0) {
        if (complete) {
          i++;
          continue;
        }
        return finish(text.slice(0, i));
      }
      if (end + 1 > cut) cut = end + 1;
      i = end + 1;
      continue;
    }
    if (ch === "&") {
      const m = /^&(#\d+|#x[0-9a-f]+|[a-z]+);/i.exec(text.slice(i, i + 12));
      if (m) {
        if (i + m[0].length > cut) cut = i + m[0].length;
        i += m[0].length;
        continue;
      }
    }
    i++;
  }
  return finish(closeEmphasis(holdMarkers(text.slice(0, cut))));
}

const finish = (shown: string) => shown;

/** The end of a link "[text](url)" starting at `start`: the index of ")", -1 if unfinished, -2 if not a link. */
function linkEnd(text: string, start: number): number {
  const close = text.indexOf("]", start + 1);
  if (close < 0) return -1;
  if (close + 1 >= text.length) return -1;
  if (text[close + 1] !== "(") return -2;
  const paren = text.indexOf(")", close + 2);
  return paren < 0 ? -1 : paren;
}

/** A line that so far holds only a marker waits; so does a trailing mark of unknown meaning. */
function holdMarkers(shown: string): string {
  const lastLine = shown.slice(shown.lastIndexOf("\n") + 1);
  if (/^\s*([-*+]|\d+[.)]|#{1,6}|>|```\w*|\$\$?)\s*$/.test(lastLine) && lastLine.length > 0) {
    return shown.slice(0, shown.length - lastLine.length);
  }
  return shown.replace(/[*_[<]+$/, "");
}

/** Bold and italics cut short are closed early, innermost first, before any trailing space. */
function closeEmphasis(shown: string): string {
  const stack: string[] = [];
  let inCode = false;
  let inMath = false;
  for (let i = 0; i < shown.length; i++) {
    const ch = shown[i];
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") inCode = !inCode;
    if (ch === "$") inMath = !inMath;
    if (inCode || inMath) continue;
    if (ch === "*" || ch === "_") {
      const mark = shown.startsWith(ch + ch, i) ? ch + ch : ch;
      const before = shown[i - 1] ?? " ";
      const after = shown[i + mark.length] ?? "";
      if (stack.at(-1) === mark && /\S/.test(before)) {
        stack.pop();
      } else if (after && /\S/.test(after) && !(ch === "_" && /\w/.test(before))) {
        stack.push(mark);
      }
      i += mark.length - 1;
    }
  }
  if (!stack.length) return shown;
  const trailing = /\s*$/.exec(shown)![0];
  const body = shown.slice(0, shown.length - trailing.length);
  return body + stack.reverse().join("") + trailing;
}
