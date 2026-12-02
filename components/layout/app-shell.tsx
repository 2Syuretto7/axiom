import type { ReactNode } from "react";
import { Frame } from "./frame";
import { MainNav } from "./top-bar";

/**
 * Every signed-in page: the frame, with the top bar's links. All navigation
 * is on the top bar; there is no sidebar and no search.
 */
export function AppShell({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <Frame nav={<MainNav />} footer={footer}>
      {children}
    </Frame>
  );
}
