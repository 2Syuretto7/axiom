"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useMyLesson } from "@/components/MyLesson";
import { barLink, navItems } from "./nav";
import { isCurrent } from "./NavLinks";

/** Under 768 px: Menu opens a modal panel that drops down from the bar. */
export function PhoneMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const lesson = useMyLesson();
  const items = [{ label: "Home", detail: "Start", href: "/" }, ...navItems];

  const close = () => dialog.current?.close();

  return (
    <div className="md:hidden">
      <button type="button" className={barLink} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        Menu
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="menu-title"
        className="menu-panel fixed inset-x-0 top-0 z-50 m-0 h-auto max-h-dvh w-full max-w-none border-b border-hairline bg-canvas p-0 text-ink backdrop:bg-canvas/70"
        onClick={(event) => {
          const box = dialog.current?.getBoundingClientRect();
          if (box && event.clientY > box.bottom) close();
        }}
      >
        <div className="mx-auto w-full max-w-page px-4 sm:px-8">
          <div className="flex h-topbar items-center justify-between border-b border-hairline">
            <h2 id="menu-title" className="font-mono text-mono-section text-ink uppercase">
              Menu
            </h2>
            <button type="button" className={barLink} onClick={close}>
              Close
            </button>
          </div>
          <nav aria-label="Main">
            <ul className="py-2">
              {items.map((item) => {
                const href = item.href === "lesson" ? lesson.href : item.href;
                const current = item.href === "/" ? pathname === "/" : isCurrent(pathname, item.href, lesson.href);
                return (
                  <li key={item.label}>
                    <Link
                      href={href}
                      onClick={close}
                      aria-current={current ? "page" : undefined}
                      className={`-mx-3 flex h-11 items-center justify-between gap-4 px-3 ${
                        current ? "bg-active-fill text-active-ink" : "text-ink hover:bg-raised"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`truncate font-mono text-mono-label uppercase ${current ? "text-active-ink" : "text-ink-faint"}`}
                      >
                        {item.detail}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
