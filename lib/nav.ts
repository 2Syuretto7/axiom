/** The app's main pages, in the order the sidebar lists them. */
export const NAV_GROUPS: Array<{ group: string; items: Array<{ href: string; label: string }> }> = [
  {
    group: "Study",
    items: [
      { href: "/", label: "Learn" },
      { href: "/map", label: "Concept map" },
    ],
  },
  {
    group: "You",
    items: [
      { href: "/portfolio", label: "Portfolio" },
      { href: "/settings", label: "Settings" },
    ],
  },
];
