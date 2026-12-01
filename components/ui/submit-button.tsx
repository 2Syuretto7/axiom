"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "./button";

/**
 * The primary button that sends its form. A press shows at once that the
 * request is on its way, in words such as "Opening", and further presses
 * are ignored until it is answered, so one press is one request.
 */
export function SubmitButton({ children, busy }: { children: ReactNode; busy: string }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      aria-busy={pending || undefined}
      onClick={(e) => {
        if (pending) e.preventDefault();
      }}
    >
      {pending ? busy : children}
    </Button>
  );
}
