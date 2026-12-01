import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeSync } from "@/components/theme/theme-sync";
import { palette } from "@/lib/design/palette";
import { themeScript } from "@/lib/design/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Axiom",
    template: "%s · Axiom",
  },
  description:
    "A personal university for mathematics and philosophy, from counting to graduate level.",
  applicationName: "Axiom",
  robots: { index: false, follow: false },
  // Added to a home screen, Axiom opens on its own, like an app.
  appleWebApp: { capable: true, title: "Axiom", statusBarStyle: "black" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: palette.gray900,
  colorScheme: "dark light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-IN"
      className={`dark ${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="bg-canvas text-fg font-sans antialiased">
        {children}
        <ThemeSync />
      </body>
    </html>
  );
}
