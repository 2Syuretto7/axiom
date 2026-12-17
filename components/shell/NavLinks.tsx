"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMyLesson } from "@/components/MyLesson";
import { barLink, navItems } from "./nav";

export function isCurrent(pathname: string, href: string, lessonHref: string) {
  if (href === "lesson") return pathname === lessonHref;
  return pathname === href || (href === "/programmes" && pathname.startsWith("/courses/") && pathname.split("/").length === 3);
}

/** The bar's page links, from 768 px. */
export function NavLinks() {
  const pathname = usePathname();
  const lesson = useMyLesson();
  return (
    <nav aria-label="Main" className="hidden md:block">
    <ul className="flex items-center gap-6">
      {navItems.map((item) => {
        const href = item.href === "lesson" ? lesson.href : item.href;
        return (
          <li key={item.label}>
            <Link
              href={href}
              className={barLink}
              aria-current={isCurrent(pathname, item.href, lesson.href) ? "page" : undefined}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
    </nav>
  );
}
