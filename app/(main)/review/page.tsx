import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { ReviewRunner } from "@/components/assess/ReviewRunner";
import { Page, PageHeader } from "@/components/ui/Frame";

export const metadata: Metadata = { title: "Review · Axiom" };

export default function ReviewPage() {
  return (
    <Page>
      <div className="max-w-[760px]">
        <PageHeader
          eyebrow="Spaced review"
          title="Review"
          description="Questions from the units you have completed, brought back just as you are about to forget them."
          quiet
        />
        <ReviewRunner />
      </div>
    </Page>
  );
}
