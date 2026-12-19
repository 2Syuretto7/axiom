import "katex/dist/katex.min.css";
import type { Metadata } from "next";
import { ReviewRunner } from "@/components/review/ReviewRunner";
import { ArrowLink } from "@/components/ui/Button";
import { Page, PageHeader } from "@/components/ui/Frame";

export const metadata: Metadata = { title: "Review · Axiom" };

export default function ReviewPage() {
  return (
    <Page>
      <div className="max-w-[760px]">
        <PageHeader
          eyebrow="Spaced review"
          title="Review"
          description="New questions on the units you have completed: a fast round on the clock, then a slow round to think through."
          quiet
        />
        <ReviewRunner />
        <p className="mt-10 text-small">
          <ArrowLink href="/learn">Continue with today’s plan</ArrowLink>
        </p>
      </div>
    </Page>
  );
}
