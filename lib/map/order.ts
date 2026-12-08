/**
 * The order the map lists a batch's ideas in: the order they are taught, as
 * Bedrock's Map lists them. Each lesson's ideas come in the lesson's order,
 * and any idea no lesson teaches yet comes last, in the order the graph names
 * it. The content checks already hold lessons to an order where every
 * prerequisite is taught first (lib/content/validate.ts), so every idea comes
 * after everything it needs. Pure, so it is tested on random courses.
 */
export function teachingOrder(
  ideas: readonly string[],
  lessons: ReadonlyArray<{ teaches: readonly string[] }>,
): string[] {
  const here = new Set(ideas);
  const listed = new Set<string>();
  for (const lesson of lessons) {
    for (const id of lesson.teaches) if (here.has(id)) listed.add(id);
  }
  for (const id of ideas) listed.add(id);
  return [...listed];
}
