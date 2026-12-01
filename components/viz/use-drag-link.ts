"use client";

import { useRef, useState, type PointerEvent, type RefObject } from "react";

export type Point = { x: number; y: number };

/** How far a pointer must move, in pixels, before a press becomes a drag. */
const DRAG_THRESHOLD = 6;

/**
 * Dragging a line from one thing to another, by mouse, pen or finger, for any
 * visualisation that links things together. A press that does not move is
 * left alone, so it still counts as a tap, and the tap that a drag would
 * otherwise also produce is swallowed. The line is in pixels relative to the
 * drawing area, ready for an SVG laid over it.
 */
export function useDragLink<Source>({
  area,
  start,
  onDrop,
}: {
  area: RefObject<HTMLElement | null>;
  /** Where the line leaves the thing being dragged, relative to the area. */
  start: (el: HTMLElement) => Point;
  /** Called with whatever element the pointer was released over. */
  onDrop: (source: Source, target: Element | null) => void;
}) {
  const [line, setLine] = useState<{ from: Point; to: Point } | null>(null);
  const drag = useRef<{
    source: Source;
    el: HTMLElement;
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const dragged = useRef(false);

  function bind(source: Source) {
    return {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (e.button !== 0) return;
        dragged.current = false;
        drag.current = {
          source,
          el: e.currentTarget,
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          moved: false,
        };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < DRAG_THRESHOLD) return;
        d.moved = true;
        const box = area.current?.getBoundingClientRect();
        if (!box) return;
        setLine({ from: start(d.el), to: { x: e.clientX - box.left, y: e.clientY - box.top } });
      },
      onPointerUp(e: PointerEvent<HTMLElement>) {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        drag.current = null;
        setLine(null);
        if (!d.moved) return;
        dragged.current = true;
        onDrop(d.source, document.elementFromPoint(e.clientX, e.clientY));
      },
      onPointerCancel() {
        drag.current = null;
        setLine(null);
      },
    };
  }

  /** True, once, for the click that ends a drag, so that it is not also taken as a tap. */
  function endedDrag() {
    const was = dragged.current;
    dragged.current = false;
    return was;
  }

  return { line, bind, endedDrag };
}
