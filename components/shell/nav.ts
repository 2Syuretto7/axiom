export type NavItem = { label: string; detail: string; href: string | "lesson" };

/** The bar's page links, a handful of short single words. Home is the wordmark. */
export const navItems: NavItem[] = [
  { label: "Programmes", detail: "All courses", href: "/programmes" },
  { label: "Lesson", detail: "Your next step", href: "lesson" },
  { label: "Settings", detail: "Account", href: "/settings" },
];

export const barLink =
  "text-small text-link underline-offset-4 hover:underline aria-[current=page]:text-ink aria-[current=page]:no-underline";
