"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { Cup, Minus, Plus, Saucer } from "@/components/ui/icons";
import {
  MAX_ROW,
  MIN_ROW,
  describeVerdict,
  emptyMatching,
  memberLabel,
  pairRest,
  pairSides,
  partnerOf,
  resize,
  verdict,
  type Matching,
  type Nouns,
  type Side,
} from "@/lib/viz/matching";
import { Figure } from "./figure";
import { useDragLink, type Point } from "./use-drag-link";

const CUP: Nouns = { one: "cup", many: "cups" };
const SAUCER: Nouns = { one: "saucer", many: "saucers" };
const NOUN: Record<Side, Nouns> = { top: CUP, bottom: SAUCER };

type Picked = { side: Side; index: number };

/** Where a line meets a member: under a cup, over a saucer. */
function spotOf(el: Element, area: Element): Point {
  const a = area.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const side = (el as HTMLElement).dataset.matchSide as Side;
  return { x: r.left + r.width / 2 - a.left, y: (side === "top" ? r.bottom : r.top) - a.top };
}

/**
 * Cups and saucers, paired one to one. The learner pairs them by tapping a cup
 * and then a saucer (or the other way round), by dragging one onto the other,
 * or from the keyboard, and the explorer says which row has more as soon as
 * one runs out, without ever counting either.
 */
export function MatchingExplorer({ cups = 4, saucers = 5 }: { cups?: number; saucers?: number }) {
  const [m, setM] = useState<Matching>(() => emptyMatching(cups, saucers));
  const [picked, setPicked] = useState<Picked | null>(null);
  const [said, setSaid] = useState("");
  const [spots, setSpots] = useState<{ top: Point[]; bottom: Point[] }>({ top: [], bottom: [] });
  const area = useRef<HTMLDivElement>(null);
  const help = useId();

  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    const measure = () => {
      const at = (side: Side) =>
        Array.from(el.querySelectorAll(`[data-match-side=${side}]`), (b) => spotOf(b, el));
      setSpots({ top: at("top"), bottom: at("bottom") });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [m.top, m.bottom]);

  function link(from: Picked, to: number) {
    const next = pairSides(m, from, to);
    const [t, b] = from.side === "top" ? [from.index, to] : [to, from.index];
    const joined = next.partner[t] === b;
    setM(next);
    setPicked(null);
    setSaid(
      joined
        ? `Cup ${t + 1} and saucer ${b + 1} are paired.`
        : `Cup ${t + 1} and saucer ${b + 1} are apart again.`,
    );
  }

  const { line, bind, endedDrag } = useDragLink<Picked>({
    area,
    start: (el) => spotOf(el, area.current!),
    onDrop(source, target) {
      const hit = target?.closest<HTMLElement>("[data-match-side]");
      if (!hit || hit.dataset.matchSide === source.side) return;
      link(source, Number(hit.dataset.matchIndex));
    },
  });

  function tap(side: Side, index: number) {
    if (endedDrag()) return;
    if (picked && picked.side !== side) {
      link(picked, index);
      return;
    }
    if (picked?.index === index) {
      setPicked(null);
      setSaid(`${memberLabel(m, side, index, CUP, SAUCER)}. Put back.`);
      return;
    }
    setPicked({ side, index });
    const other = NOUN[side === "top" ? "bottom" : "top"].one;
    setSaid(`${memberLabel(m, side, index, CUP, SAUCER)}. Picked up: now choose a ${other}.`);
  }

  function change(next: Matching, message: string) {
    setM(next);
    setPicked(null);
    setSaid(message);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === "Escape" && picked) {
      e.stopPropagation();
      setPicked(null);
      setSaid("Put back.");
    }
  }

  const state = verdict(m);
  const finished = state !== "unfinished";
  const rows: Side[] = ["top", "bottom"];

  return (
    <Figure
      kind="matching"
      title="Matching explorer"
      description={
        <>
          Cups along the top, saucers along the bottom, and a line from each cup to the saucer it
          sits on. Pair them until one row runs out: the row with something left over has more, and
          if nothing is left over the rows are the same size. Nobody counts anything.
        </>
      }
    >
      <p id={help} className="text-small text-fg-secondary">
        Tap a cup and then a saucer to pair them, or drag one onto the other. Do it again to
        separate them. From the keyboard, press Enter on a cup and then on a saucer.
      </p>

      <div ref={area} className="relative mt-5 select-none" onKeyDown={onKeyDown}>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full text-fg-secondary"
          data-testid="matching-lines"
        >
          {m.partner.map((b, t) => {
            const from = spots.top[t];
            const to = b === null ? undefined : spots.bottom[b];
            if (!from || !to) return null;
            return (
              <line
                key={`${t}-${b}`}
                data-pair={`${t}-${b}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="currentColor"
                strokeWidth="1.5"
              />
            );
          })}
          {line ? (
            <line
              x1={line.from.x}
              y1={line.from.y}
              x2={line.to.x}
              y2={line.to.y}
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          ) : null}
        </svg>

        {rows.map((side) => {
          const count = side === "top" ? m.top : m.bottom;
          return (
            <div
              key={side}
              role="group"
              aria-label={side === "top" ? "Cups" : "Saucers"}
              className={cn(
                "relative flex justify-center gap-1 sm:gap-3",
                side === "bottom" && "mt-14",
              )}
            >
              {Array.from({ length: count }, (_, i) => {
                const paired = partnerOf(m, side, i) !== null;
                const isPicked = picked?.side === side && picked.index === i;
                return (
                  <button
                    key={i}
                    type="button"
                    data-match-side={side}
                    data-match-index={i}
                    aria-label={memberLabel(m, side, i, CUP, SAUCER)}
                    aria-pressed={isPicked}
                    aria-describedby={help}
                    onClick={() => tap(side, i)}
                    {...bind({ side, index: i })}
                    className={cn(
                      "flex h-12 w-12 touch-none items-center justify-center rounded-control border bg-canvas",
                      isPicked
                        ? "border-focus bg-active-fill text-active"
                        : paired
                          ? "border-fg-faint text-fg"
                          : finished
                            ? "border-warning text-warning"
                            : "border-line text-fg-secondary hover:border-fg-faint hover:text-fg",
                    )}
                  >
                    {side === "top" ? (
                      <Cup width={28} height={28} />
                    ) : (
                      <Saucer width={28} height={28} />
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <p
        role="status"
        className="mt-5 min-h-12 text-body text-fg"
        data-testid="matching-verdict"
        data-verdict={state}
      >
        {said ? <span className="sr-only">{said} </span> : null}
        {describeVerdict(m, CUP, SAUCER)}
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {rows.map((side) => {
          const noun = NOUN[side];
          const count = side === "top" ? m.top : m.bottom;
          return [
            <Control
              key={`${side}-add`}
              disabled={count >= MAX_ROW}
              onClick={() => change(resize(m, side, count + 1), `A ${noun.one} was added.`)}
              icon={<Plus />}
            >
              Add a {noun.one}
            </Control>,
            <Control
              key={`${side}-remove`}
              disabled={count <= MIN_ROW}
              onClick={() => change(resize(m, side, count - 1), `A ${noun.one} was taken away.`)}
              icon={<Minus />}
            >
              Take away a {noun.one}
            </Control>,
          ];
        })}
        <Control disabled={finished} onClick={() => change(pairRest(m), "The rest are paired.")}>
          Pair the rest
        </Control>
        <Control
          disabled={m.partner.every((p) => p === null)}
          onClick={() => change(emptyMatching(m.top, m.bottom), "Every pair is undone.")}
        >
          Start again
        </Control>
      </div>
    </Figure>
  );
}

function Control({
  icon,
  disabled,
  onClick,
  children,
}: {
  icon?: ReactNode;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-10 items-center gap-1.5 rounded-control border border-line px-3 text-small text-fg-secondary hover:border-fg-faint hover:text-fg disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:border-line"
    >
      {icon}
      {children}
    </button>
  );
}
