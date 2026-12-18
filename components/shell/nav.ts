export type NavItem = { label: string; detail: string; href: string };

/** The bar's page links, a handful of short single words. Home is the wordmark. */
export const navItems: NavItem[] = [
  { label: "Map", detail: "All courses", href: "/map" },
  { label: "Review", detail: "Questions due again", href: "/review" },
  { label: "Settings", detail: "Account", href: "/settings" },
];

export const barLink =
  "text-small text-link underline-offset-4 hover:underline aria-[current=page]:text-ink aria-[current=page]:no-underline";
