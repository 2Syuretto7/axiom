/**
 * Every page, in the order the top bar and the phone menu list them. There is
 * no sidebar: the top bar is the only navigation. Home is the wordmark, so the
 * bar's links start at the Map; the phone menu lists every page.
 */
export type NavItem = {
  href: string;
  label: string;
  /** A word or two for the phone menu's mono detail and the search results. */
  short: string;
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Learn", short: "Your next step" },
  { href: "/map", label: "Map", short: "Every idea" },
  { href: "/portfolio", label: "Portfolio", short: "Your work" },
  { href: "/settings", label: "Settings", short: "Account" },
];

/** Whether a link is to the page shown, or to the section it is in. */
export const isActive = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
