import Link from "next/link";
import { Frame } from "@/components/ui/Frame";
import { TutorTab } from "@/components/tutor/TutorTab";
import { NavLinks } from "./NavLinks";
import { PhoneMenu } from "./PhoneMenu";

/** The fixed top bar: the wordmark on the left, the page links on the right. Signed-out pages
 *  show the wordmark alone. */
export function TopBar({ signedOut = false, wide = false }: { signedOut?: boolean; wide?: boolean }) {
  return (
    <header data-part="top-bar" className="fixed inset-x-0 top-0 z-30 bg-canvas print:hidden">
      <Frame wide={wide}>
        <div className="flex h-topbar items-center justify-between gap-6 border-b border-hairline">
          <Link href="/" className="font-mono text-mono-section text-ink uppercase">
            Axiom
          </Link>
          {signedOut ? null : (
            <div className="flex items-center gap-6">
              <NavLinks />
              <TutorTab />
              <PhoneMenu />
            </div>
          )}
        </div>
      </Frame>
    </header>
  );
}
