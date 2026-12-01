"use client";

import { useId, useState } from "react";
import { MathEditor } from "@/components/math/math-editor";

/** The written-answer editor on its own, for the specimen page. Marking written work arrives with the grader. */
export function WrittenAnswerDemo() {
  const id = useId();
  const [value, setValue] = useState(
    "Counting in two orders gives two matchings, and chaining them pairs the first $m$ number words with the first $n$. So $m = n$.",
  );
  return <MathEditor id={id} label="Your written answer" value={value} onChange={setValue} />;
}
