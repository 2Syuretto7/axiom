import type { ReactNode } from "react";
import { Frame } from "./frame";
import { MainNav } from "./top-bar";

/**
 * Every signed-in page: the frame, with the top bar's links. All navigation
 * is on the top bar; there is no sidebar and no search. A page with the
 * tutor (a lesson, a review, a capstone) says so, and the bar shows its tab
 * from the first paint, so nothing in the bar moves when the tutor loads.
 */
export function AppShell({
  children,
  footer,
  tutor = false,
}: {
  children: ReactNode;
  footer?: ReactNode;
  tutor?: boolean;
}) {
  return (
    <Frame nav={<MainNav tutor={tutor} />} footer={footer}>
      {children}
    </Frame>
  );
}
