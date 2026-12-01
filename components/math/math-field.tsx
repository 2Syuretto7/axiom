"use client";

import "katex/dist/katex.min.css";
import type { MathfieldElement } from "mathlive";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/**
 * A maths answer field. MathLive turns typing into typeset maths as you go:
 * "/" makes a fraction, "^" a power, "sqrt" a root, "forall" ∀, "->" →.
 * On a phone or tablet its on-screen maths keyboard opens when the field is
 * tapped. The field reports its value as LaTeX.
 *
 * MathLive is loaded in the browser only, once the field comes near the
 * screen. Until it arrives, the box keeps its final size so nothing jumps. It
 * uses the KaTeX fonts already on the page.
 */
export function MathField({
  id,
  label,
  value,
  onChange,
  describedBy,
  invalid,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (latex: string) => void;
  describedBy?: string;
  invalid?: boolean;
  className?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const field = useRef<MathfieldElement | null>(null);
  const onChangeRef = useRef(onChange);
  const initial = useRef(value);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    let cancelled = false;
    let mf: MathfieldElement | null = null;
    const load = () =>
      void import("mathlive").then(({ MathfieldElement }) => {
        if (cancelled || !host.current) return;
        MathfieldElement.fontsDirectory = null;
        MathfieldElement.soundsDirectory = null;
        mf = new MathfieldElement();
        mf.id = id;
        mf.setAttribute("aria-label", label);
        mf.setAttribute("smart-fence", "on");
        mf.setAttribute("math-virtual-keyboard-policy", "auto");
        mf.textContent = initial.current;
        mf.addEventListener("input", () => onChangeRef.current(mf!.value));
        // Options that need a mounted field are set once it is in the page.
        host.current.replaceChildren(mf);
        mf.menuItems = [];
        // Its name came from a hover bubble the stylesheet hides.
        mf.shadowRoot
          ?.querySelector("[part=virtual-keyboard-toggle]")
          ?.setAttribute("aria-label", "Show or hide the maths keyboard");
        host.current.dataset.ready = "true";
        field.current = mf;
      });
    // A lesson can hold several questions far down the page: MathLive comes when the first
    // field nears the screen, not with the page.
    const near =
      host.current && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (!entries.some((e) => e.isIntersecting)) return;
              near?.disconnect();
              load();
            },
            { rootMargin: "50% 0px" },
          )
        : null;
    if (near && host.current) near.observe(host.current);
    else load();
    return () => {
      cancelled = true;
      near?.disconnect();
      mf?.remove();
      field.current = null;
    };
  }, [id, label]);

  // Keep the field in step when the value is reset from outside.
  useEffect(() => {
    const mf = field.current;
    if (mf && mf.value !== value) mf.value = value;
  }, [value]);

  useEffect(() => {
    const mf = field.current;
    if (!mf) return;
    if (describedBy) mf.setAttribute("aria-describedby", describedBy);
    else mf.removeAttribute("aria-describedby");
    if (invalid) mf.setAttribute("aria-invalid", "true");
    else mf.removeAttribute("aria-invalid");
  });

  return (
    <div
      ref={host}
      data-testid={`${id}-host`}
      className={cn(
        "math-input flex min-h-12 w-full items-center rounded-app border border-line-input px-3",
        "focus-within:border-focus focus-within:outline-2 focus-within:outline-focus",
        invalid && "border-error",
        className,
      )}
    />
  );
}
