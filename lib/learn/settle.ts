/**
 * When a practice set is finished, question by question. Pure, so the store,
 * the pages and the tests share one rule.
 *
 * - A lesson is complete only once every one of its own questions is right.
 *   A wrong answer stays open for another try; a shown worked solution brings
 *   a fresh question in its place, which must then be answered right.
 * - The recall questions on earlier ideas that open a set must be answered,
 *   but need not be right: a slip on an old idea never holds a new lesson
 *   back. A wrong answer shows the worked solution at once.
 * - A question reported as faulty is set aside and needs nothing more.
 *
 * Outside a lesson's own set, a shown solution ends a question as before.
 */

export type Role = "own" | "recall";

export type SettlingItem = {
  instanceId: string;
  role: Role;
  /** The question this one was served in place of, after its solution was shown. */
  replaces: string | null;
  attempts: number;
  solved: boolean;
  revealed: boolean;
  voided: boolean;
};

/** Takes no more answers: solved, its solution shown, or set aside. */
export const isClosed = (i: Pick<SettlingItem, "solved" | "revealed" | "voided">) =>
  i.solved || i.revealed || i.voided;

/** A recall question answered wrong: its worked solution is on show, and it may be tried again. */
export const isMissedRecall = (i: SettlingItem) =>
  i.role === "recall" && i.attempts > 0 && !i.solved && !i.voided;

/** The worked solution is the learner's to see. */
export const solutionShown = (i: SettlingItem) =>
  !i.voided && (i.solved || i.revealed || isMissedRecall(i));

/**
 * Whether each question of a set needs nothing more for the set to finish,
 * by instance id.
 */
export function settledItems<T extends SettlingItem>(
  set: { context: "lesson" | "review" },
  items: T[],
): Map<string, boolean> {
  const replaced = new Set(items.flatMap((i) => (i.replaces ? [i.replaces] : [])));
  return new Map(
    items.map((i) => {
      if (i.solved || i.voided) return [i.instanceId, true];
      if (i.role === "recall") return [i.instanceId, i.revealed || i.attempts > 0];
      if (!i.revealed) return [i.instanceId, false];
      // In a lesson's own set, a shown solution waits on the fresh question in its place.
      return [i.instanceId, set.context !== "lesson" || replaced.has(i.instanceId)];
    }),
  );
}

/** Every question in the set is settled, so the set is finished. */
export function isSettled<T extends SettlingItem>(
  set: { context: "lesson" | "review" },
  items: T[],
): boolean {
  return [...settledItems(set, items).values()].every(Boolean);
}

/** Own questions in a lesson's set whose solution was shown with no fresh question yet in place. */
export function needingFreshQuestion<T extends SettlingItem>(
  set: { context: "lesson" | "review" },
  items: T[],
): T[] {
  if (set.context !== "lesson") return [];
  const replaced = new Set(items.flatMap((i) => (i.replaces ? [i.replaces] : [])));
  return items.filter(
    (i) => i.role === "own" && i.revealed && !i.solved && !i.voided && !replaced.has(i.instanceId),
  );
}

/** The question first served in a chain of fresh questions, each in place of the last. */
export function rootOf<T extends Pick<SettlingItem, "instanceId" | "replaces">>(
  items: T[],
  instanceId: string,
): T | undefined {
  const byId = new Map(items.map((i) => [i.instanceId, i]));
  let at = byId.get(instanceId);
  for (let steps = 0; at?.replaces && byId.has(at.replaces) && steps < items.length; steps++)
    at = byId.get(at.replaces);
  return at;
}

/**
 * Questions in the order a reader meets them, with each fresh question
 * straight after the one it takes the place of. `firsts` holds the
 * questions first served, in reading order; the rest of `all` follow their own.
 */
export function withFreshInPlace<T extends Pick<SettlingItem, "instanceId" | "replaces">>(
  firsts: T[],
  all: T[],
): T[] {
  const after = new Map<string, T>();
  for (const i of all) if (i.replaces) after.set(i.replaces, i);
  const out: T[] = [];
  for (const first of firsts) {
    out.push(first);
    for (let at = after.get(first.instanceId); at; at = after.get(at.instanceId)) out.push(at);
  }
  return out;
}

/**
 * How the page names each question, given in the order the page shows them:
 * "Review 2 of 3" or "Question 5 of 9", counting the questions first
 * served, and "Question 5 again" for a fresh question in place of one whose
 * solution was shown.
 */
export function questionLabels<T extends Pick<SettlingItem, "instanceId" | "replaces" | "role">>(
  items: T[],
  words: { recall: string; own: string } = { recall: "Review", own: "Question" },
): Map<string, string> {
  const labels = new Map<string, string>();
  for (const role of ["recall", "own"] as const) {
    const group = items.filter((i) => i.role === role);
    const firsts = group.filter(
      (i) => !i.replaces || !group.some((g) => g.instanceId === i.replaces),
    );
    for (const i of group) {
      const root = rootOf(group, i.instanceId)!;
      const n = firsts.indexOf(root) + 1;
      labels.set(
        i.instanceId,
        root === i ? `${words[role]} ${n} of ${firsts.length}` : `${words[role]} ${n} again`,
      );
    }
  }
  return labels;
}

/**
 * How far the set has come, counting each question first served once: done
 * when it, or the last fresh question in its place, is settled.
 */
export function progressOf<T extends SettlingItem>(
  set: { context: "lesson" | "review" },
  items: T[],
): { total: number; done: number } {
  const settled = settledItems(set, items);
  const firsts = items.filter(
    (i) => !i.replaces || !items.some((g) => g.instanceId === i.replaces),
  );
  const after = new Map<string, T>();
  for (const i of items) if (i.replaces) after.set(i.replaces, i);
  let done = 0;
  for (const first of firsts) {
    let last = first;
    for (let at = after.get(first.instanceId); at; at = after.get(at.instanceId)) last = at;
    if (settled.get(last.instanceId)) done++;
  }
  return { total: firsts.length, done };
}
