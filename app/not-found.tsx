import { TopBar } from "@/components/shell/TopBar";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, Frame } from "@/components/ui/Frame";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main id="main" className="flex min-h-dvh flex-col pt-topbar">
        <Frame className="flex flex-1 flex-col justify-center py-16 sm:py-24">
          <Eyebrow>Not found</Eyebrow>
          <h1 className="mt-4 text-h3 sm:text-h3-lg">Nothing here.</h1>
          <p className="mt-4 max-w-measure text-lead text-ink-secondary">This page does not exist.</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink href="/">Go home</ButtonLink>
          </div>
        </Frame>
      </main>
    </>
  );
}
