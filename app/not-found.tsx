import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";

export default function NotFound() {
  return (
    <AppShell>
      <main id="main" className="flex flex-1 flex-col justify-center py-16 sm:py-24">
        <Eyebrow>Not found</Eyebrow>
        <h1 className="mt-4 text-h3 sm:text-h3-large">Nothing here.</h1>
        <p className="mt-4 max-w-measure text-lead text-fg-secondary">
          This page does not exist. Everything Axiom teaches starts from the home page.
        </p>
        <div className="mt-10">
          <Button href="/" variant="secondary">
            Go home
          </Button>
        </div>
      </main>
    </AppShell>
  );
}
