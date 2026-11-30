import type { ReactNode } from "react";
import { Alert } from "./icons";

/** An error under a form: icon and words, announced to screen readers. */
export function FormError({ id, children }: { id?: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-3 flex items-start gap-2 text-small text-error">
      <Alert className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
