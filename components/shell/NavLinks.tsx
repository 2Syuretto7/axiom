"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { barLink, navItems } from "./nav";

export function isCurrent(pathname: string, href: string) {
  return pathname === href || (href === "/programmes" && pathname.startsWith("/courses/") && pathname.split("/").length === 3);
}

/** The bar's page links, from 768 px. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden md:block">
    <ul className="flex items-center gap-6">
      {navItems.map((item) => (
        <li key={item.label}>
          <Link href={item.href} className={barLink} aria-current={isCurrent(pathname, item.href) ? "page" : undefined}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
    </nav>
  );
}
