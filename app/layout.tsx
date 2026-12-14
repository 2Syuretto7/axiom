import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { MyLessonLink } from "@/components/MyLesson";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Axiom",
  description: "A personal university for mathematics, from foundations to graduate level.",
};

// Runs before paint so the page never flashes the wrong theme. Dark is the default.
const themeScript = `try{var t=localStorage.getItem("axiom-theme"),r=document.documentElement;if(t==="light"||t==="sepia"){r.classList.remove("dark");r.dataset.theme=t;if(t==="sepia")r.classList.add("sepia")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" data-theme="dark" className={`dark ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <header className="header">
          <div className="container header-inner">
            <Link href="/" className="wordmark">
              Axiom
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href="/programmes">Programmes</Link>
              <MyLessonLink />
            </nav>
            <ThemeSwitch />
          </div>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <div className="container footer-inner">
            <span className="eyebrow">Axiom · a personal university</span>
            <span>Six programmes, 48 courses, one learner.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
