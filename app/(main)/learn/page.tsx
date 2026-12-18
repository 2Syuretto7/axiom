import type { Metadata } from "next";
import { LearnRunner } from "@/components/plan/LearnRunner";
import { Page } from "@/components/ui/Frame";

export const metadata: Metadata = { title: "Learn · Axiom" };

/** Where Learn goes: straight on to the next step of today's session. */
export default function LearnPage() {
  return (
    <Page>
      <LearnRunner />
    </Page>
  );
}
