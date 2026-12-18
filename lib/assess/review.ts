import "server-only";
import { findQuestion } from "./load";
import { attemptedUnits, reviewQueue } from "./store";

/** Questions in review from units whose quiz has been sat (passed or not), with when each is due.
 *  A failed quiz's missed questions come back the next day, ahead of its retake. */
export async function eligibleReviews() {
  const [queue, sat] = await Promise.all([reviewQueue(), attemptedUnits()]);
  return queue.flatMap((item) => {
    const found = findQuestion(item.questionId);
    if (!found || found.question.type === "written") return [];
    if (!sat.has(`${found.course}/${found.assessment}`)) return [];
    return [{ ...item, ...found }];
  });
}

export async function reviewDueCount(now = Date.now()) {
  return (await eligibleReviews()).filter((i) => new Date(i.dueAt).getTime() <= now).length;
}
