"use client";

import { gradeSampleAnswer, type SampleGrading } from "@/app/design/actions";
import type { Answer, CheckResult } from "@/lib/assess/answers";
import type { PublicItem } from "@/lib/assess/public-item";
import { AnswerBox, CheckRefused } from "./answer-box";

const settle = (r: SampleGrading): CheckResult => {
  if (!r.ok) throw new CheckRefused(r.message);
  return r.result;
};

/** The specimen page's written question, graded by the real grader. */
export function WrittenSample({ item }: { item: PublicItem }) {
  return (
    <AnswerBox
      item={item}
      check={async (_id: string, answer: Answer) => settle(await gradeSampleAnswer(answer))}
      appeal={async (_id: string, answer: Answer, note: string) =>
        settle(await gradeSampleAnswer(answer, note))
      }
    />
  );
}
