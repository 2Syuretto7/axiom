"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Cross } from "@/components/ui/Icons";
import { prepare, trayPhoto } from "@/components/tutor/photos";
import type { Answer } from "./api";

// A written answer: typed (Markdown with $…$ maths, previewed as it will be read), photographed
// (up to six pages of handwriting), or both.

type Written = Extract<Answer, { kind: "written" }>;

const MAX = 6;

let render: ((md: string) => string) | null = null;
function useRenderer() {
  const [r, setR] = useState(() => render);
  useEffect(() => {
    if (r) return;
    import("@/lib/tutor/render").then((m) => {
      render = m.renderMarkdown;
      setR(() => m.renderMarkdown);
    });
  }, [r]);
  return r;
}

export function WrittenAnswer({
  label,
  value,
  onChange,
  disabled,
  photos,
}: {
  label: string;
  value: Written;
  onChange: (a: Answer) => void;
  disabled: boolean;
  photos?: { upload: (file: Blob) => Promise<string>; url: (id: string) => string };
}) {
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(0);
  const [problem, setProblem] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  });
  const renderer = useRenderer();

  async function add(files: FileList | null) {
    if (!files || !photos) return;
    setProblem("");
    const room = MAX - latest.current.photoIds.length;
    const list = Array.from(files).slice(0, Math.max(0, room));
    if (files.length > room) setProblem(`Up to ${MAX} photos for each question.`);
    for (const file of list) {
      setBusy((b) => b + 1);
      try {
        const jpeg = await prepare(trayPhoto(file));
        const id = await photos.upload(jpeg);
        const now = latest.current;
        onChange({ ...now, photoIds: [...now.photoIds, id] });
      } catch (error) {
        setProblem(error instanceof Error ? error.message : "This photo could not be added.");
      } finally {
        setBusy((b) => b - 1);
      }
    }
  }

  return (
    <div>
      {!disabled ? (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-small text-ink-faint">Type with $…$ for maths, or photograph your handwriting, or both.</p>
          <button
            type="button"
            className="font-mono text-mono-label text-link uppercase underline-offset-4 hover:underline"
            onClick={() => setPreview((p) => !p)}
            aria-pressed={preview}
          >
            {preview ? "Edit" : "Preview"}
          </button>
        </div>
      ) : null}
      {preview || disabled ? (
        value.text.trim() ? (
          <div
            className="reading-body assess-prose assess-small border border-hairline p-4"
            dangerouslySetInnerHTML={{ __html: renderer ? renderer(value.text) : "" }}
          />
        ) : disabled ? (
          <p className="text-small text-ink-faint">{value.photoIds.length ? "Answered in photos." : "No typed answer."}</p>
        ) : (
          <p className="border border-hairline p-4 text-small text-ink-faint">Nothing typed yet.</p>
        )
      ) : (
        <label className="block">
          <span className="sr-only">{label}</span>
          <textarea
            className="block min-h-48 w-full resize-y border border-input bg-transparent px-3 py-2.5 font-mono text-small text-ink"
            value={value.text}
            onChange={(e) => onChange({ ...value, text: e.target.value })}
            spellCheck={false}
          />
        </label>
      )}

      {photos ? (
        <div className="mt-4">
          {value.photoIds.length ? (
            <ul className="flex flex-wrap gap-3" aria-label="Photos of your working">
              {value.photoIds.map((pid, i) => (
                <li key={pid} className="relative">
                  <a href={photos.url(pid)} target="_blank" rel="noreferrer" className="block border border-hairline">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photos.url(pid)} alt={`Page ${i + 1} of your working`} className="h-28 w-auto object-cover" />
                  </a>
                  {!disabled ? (
                    <button
                      type="button"
                      className="absolute top-1 right-1 bg-canvas p-1 text-ink"
                      aria-label={`Remove page ${i + 1}`}
                      onClick={() => onChange({ ...value, photoIds: value.photoIds.filter((x) => x !== pid) })}
                    >
                      <Cross size={14} />
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
          {!disabled ? (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  add(e.target.files);
                  e.target.value = "";
                }}
              />
              <Button size="small" onClick={() => fileRef.current?.click()} disabled={busy > 0 || value.photoIds.length >= MAX}>
                {busy > 0 ? "Adding photo…" : "Add photos of working"}
              </Button>
              <span className="text-small text-ink-faint">{value.photoIds.length} of {MAX}</span>
            </div>
          ) : null}
          <p role="status" className="mt-2 text-small text-error">
            {problem}
          </p>
        </div>
      ) : null}
    </div>
  );
}
