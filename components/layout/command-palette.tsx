"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { SEARCH_GROUPS, searchEntries, type SearchEntry } from "@/lib/search";
import { useShell } from "./shell-state";

/**
 * Search, from the top bar or Ctrl K / ⌘K. The top bar turns into a
 * full-width search field; results are grouped by kind and fully keyboard
 * operable: arrows move, Enter opens, Escape closes.
 */
export function CommandPalette({ entries }: { entries: SearchEntry[] }) {
  const { searchOpen, setSearchOpen } = useShell();
  if (!searchOpen) return null;
  return <Palette entries={entries} close={() => setSearchOpen(false)} />;
}

function Palette({ entries, close }: { entries: SearchEntry[]; close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const id = useId();
  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const current = Math.min(active, Math.max(0, results.length - 1));

  useEffect(() => {
    opener.current = document.activeElement;
    input.current?.focus();
    return () => (opener.current as HTMLElement | null)?.focus?.();
  }, []);

  useEffect(() => {
    list.current
      ?.querySelector(`[data-index="${current}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const open = (e: SearchEntry | undefined) => {
    if (!e) return;
    close();
    router.push(e.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((current + 1) % Math.max(1, results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((current - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(Math.max(0, results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      open(results[current]);
    }
  };

  const optionId = (i: number) => `${id}-option-${i}`;
  let index = -1;

  return (
    <div className="fixed inset-0 z-50" onKeyDown={onKeyDown}>
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close search"
        onClick={close}
        className="absolute inset-0 bg-canvas/70"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="absolute inset-x-0 top-0 lg:left-[var(--shell-sidebar)]"
      >
        <div className="flex h-14 items-center gap-3 border-b border-line bg-canvas pl-4 pr-2 sm:pl-6 lg:pl-10">
          <Search className="shrink-0 text-fg-faint" />
          <input
            ref={input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={`${id}-results`}
            aria-activedescendant={results.length ? optionId(current) : undefined}
            aria-autocomplete="list"
            aria-label="Search for a page, lesson or concept"
            placeholder="Search for a page, lesson or concept"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            className="h-full min-w-0 flex-1 bg-transparent text-body text-fg placeholder:text-fg-faint focus:outline-none"
          />
          <button
            type="button"
            onClick={close}
            className="flex h-10 shrink-0 items-center gap-2 px-2 text-small text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
          >
            <span className="hidden sm:inline">Close search</span>
            <span className="sm:hidden">Close</span>
            <kbd className="inline-flex h-6 items-center rounded-control border border-line px-1.5 font-mono text-mono-label text-fg-faint">
              Esc
            </kbd>
          </button>
        </div>
        <div className="max-h-[min(70dvh,560px)] overflow-y-auto border-b border-line bg-raised shadow-menu">
          {results.length === 0 ? (
            <p role="status" className="px-4 py-6 text-small text-fg-secondary sm:px-6 lg:px-10">
              Nothing matches “{query.trim()}”. Try a shorter word.
            </p>
          ) : (
            <div
              ref={list}
              id={`${id}-results`}
              role="listbox"
              aria-label="Results"
              className="py-2"
            >
              {SEARCH_GROUPS.map((group) => {
                const inGroup = results.filter((r) => r.group === group);
                if (inGroup.length === 0) return null;
                return (
                  <div key={group} role="group" aria-labelledby={`${id}-${group}`}>
                    <div
                      role="presentation"
                      id={`${id}-${group}`}
                      className="px-4 pb-1 pt-3 font-mono text-mono-label uppercase text-fg-faint sm:px-6 lg:px-10"
                    >
                      {group}
                    </div>
                    {inGroup.map((r) => {
                      index++;
                      const i = index;
                      return (
                        <div
                          key={r.href}
                          id={optionId(i)}
                          role="option"
                          aria-selected={i === current}
                          data-index={i}
                          onMouseMove={() => setActive(i)}
                          onClick={() => open(r)}
                          className={cn(
                            "flex cursor-pointer items-baseline justify-between gap-4 px-4 py-2.5 sm:px-6 lg:px-10",
                            i === current ? "bg-active-fill text-active" : "text-fg",
                          )}
                        >
                          <span className="min-w-0 truncate text-body">{r.label}</span>
                          <span
                            className={cn(
                              "shrink-0 font-mono text-mono-label uppercase",
                              i === current ? "text-active" : "text-fg-faint",
                            )}
                          >
                            {r.detail}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
