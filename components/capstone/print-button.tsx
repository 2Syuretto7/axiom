"use client";

import { Button } from "@/components/ui/button";

/** Opens the browser's print dialogue, where the portfolio can also be saved as a PDF. */
export function PrintButton() {
  return (
    <Button
      type="button"
      variant="secondary"
      className="print:hidden"
      onClick={() => window.print()}
    >
      Print or save as PDF
    </Button>
  );
}
