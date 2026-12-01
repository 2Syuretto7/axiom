import "server-only";
import { learning } from "@/lib/learn/app";

/** The specimen page's written question: a real Counting item, graded for real. */
export const WRITTEN_SAMPLE_ID = "f1.counting.prove-through-fingers";

export function writtenSample() {
  const item = learning()
    .itemsByConcept.get("f1.counting")
    ?.find((i) => i.id === WRITTEN_SAMPLE_ID);
  if (!item || item.answer.kind !== "written")
    throw new Error(`The written sample ${WRITTEN_SAMPLE_ID} is missing`);
  return { ...item, answer: item.answer };
}
