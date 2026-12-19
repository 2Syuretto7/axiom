// Learner text is data. Each piece is wrapped in its own tag, and any look-alike of a server
// tag inside it has its angle brackets swapped for ‹ ›, so a learner cannot open or close one.

export const SERVER_TAGS = [
  "learner_message",
  "learner_code",
  "learner_draft",
  "learner_working",
  "turn",
  "question",
  "answer_key",
  "worked_solution",
  "authored_hints",
  "lesson",
  "learner_attempts",
  "held_back_draft",
  "draft",
  "real_question",
  "real_exercise",
  "already_written",
] as const;

const tagPattern = new RegExp(`<(\\/?\\s*(?:${SERVER_TAGS.join("|")})\\b[^<>]*)>`, "gi");

export function defuse(text: string): string {
  return text.replace(tagPattern, "‹$1›");
}

export function wrap(tag: (typeof SERVER_TAGS)[number], text: string, attrs = ""): string {
  return `<${tag}${attrs ? ` ${attrs}` : ""}>\n${defuse(text)}\n</${tag}>`;
}
