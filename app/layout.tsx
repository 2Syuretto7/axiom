import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Axiom",
  description: "A personal university for mathematics, from foundations to graduate level.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN">
      <body>
        <header className="bar">
          <Link href="/" className="wordmark">
            Axiom
          </Link>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
