"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Cross } from "@/components/ui/Icons";
import { FULL, turnedPreview, type Crop, type TrayPhoto } from "./photos";

// The photo pieces of the composer: the attach button and its menu, the in-panel camera, the
// tray of thumbnails, the crop and rotate view, and a larger view of a sent photo.

export const CameraIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
    <path d="M2 5h2.5L6 3h4l1.5 2H14v8H2z" strokeLinejoin="miter" />
    <circle cx="8" cy="9" r="2.25" />
  </svg>
);
const GalleryIcon = () => (
  <svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false">
    <path d="M2 3h12v10H2z" />
    <path d="m2 11 3.5-3.5L9 11l2-2 3 3" />
  </svg>
);

const isTouchDevice = () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

/** Hidden file inputs, and the ways to open them. */
export function usePhotoInputs(onFiles: (files: File[], replace: number | null) => void) {
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const single = useRef<HTMLInputElement>(null);
  const replacing = useRef<number | null>(null);

  const inputs = (
    <>
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []), replacing.current);
          e.target.value = "";
        }}
      />
      <input
        ref={single}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []), replacing.current);
          e.target.value = "";
        }}
      />
      <input
        ref={gallery}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          onFiles(Array.from(e.target.files ?? []), null);
          e.target.value = "";
        }}
      />
    </>
  );
  return {
    inputs,
    touch: isTouchDevice,
    openCameraInput: (replace: number | null) => {
      replacing.current = replace;
      camera.current?.click();
    },
    openFilePicker: (replace: number | null) => {
      replacing.current = replace;
      single.current?.click();
    },
    openGallery: () => gallery.current?.click(),
  };
}

/** The camera button and the menu that drops up from it. */
export function AttachMenu({ onTake, onChoose, disabled }: { onTake: () => void; onChoose: () => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const choose = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        className="tutor-icon-button"
        aria-label="Add photos"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
      >
        <CameraIcon />
      </button>
      {open ? (
        <div
          ref={menu}
          role="menu"
          aria-label="Add photos"
          className="tutor-menu"
          onKeyDown={(e) => {
            const items = Array.from(menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]") ?? []);
            const i = items.indexOf(document.activeElement as HTMLButtonElement);
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
            } else if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              setOpen(false);
              button.current?.focus();
            }
          }}
        >
          <button type="button" role="menuitem" className="tutor-menu-item" onClick={() => choose(onTake)}>
            <CameraIcon /> Take photo
          </button>
          <button type="button" role="menuitem" className="tutor-menu-item" onClick={() => choose(onChoose)}>
            <GalleryIcon /> Choose from photos
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** The in-panel camera on a laptop: the webcam, preferring a rear-facing camera. */
export function CameraView({ onCapture, onCancel, onUnavailable }: { onCapture: (b: Blob) => void; onCancel: () => void; onUnavailable: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef({ onUnavailable });
  useEffect(() => {
    latest.current = { onUnavailable };
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("no camera");
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
        if (cancelled) return;
        if (video.current) {
          video.current.srcObject = stream;
          await video.current.play();
          setReady(true);
        }
      } catch {
        if (!cancelled) latest.current.onUnavailable();
      }
    })();
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capture = () => {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    canvas.getContext("2d")!.drawImage(v, 0, 0);
    canvas.toBlob((b) => b && onCapture(b), "image/jpeg", 0.92);
  };

  return (
    <div className="tutor-overlay" role="group" aria-label="Camera">
      <video ref={video} className="tutor-camera" playsInline muted aria-label="Camera view" />
      <div className="tutor-overlay-actions">
        <Button variant="primary" size="small" chevron={false} onClick={capture} disabled={!ready}>
          Capture
        </Button>
        <Button size="small" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function Tray({ photos, onOpen, onRemove }: { photos: TrayPhoto[]; onOpen: (i: number) => void; onRemove: (i: number) => void }) {
  if (!photos.length) return null;
  return (
    <ul className="tutor-tray" aria-label="Photos to send">
      {photos.map((p, i) => (
        <li key={p.id} className="tutor-thumb">
          <button type="button" className="tutor-thumb-open" onClick={() => onOpen(i)} aria-label={`Crop or turn photo ${i + 1}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL */}
            <img src={p.preview} alt="" style={{ transform: `rotate(${p.turns * 90}deg)` }} />
          </button>
          <button type="button" className="tutor-thumb-remove" onClick={() => onRemove(i)} aria-label={`Remove photo ${i + 1}`}>
            <Cross size={16} />
          </button>
        </li>
      ))}
    </ul>
  );
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const MIN = 0.08;

function turnCrop(c: Crop, dir: 1 | -1): Crop {
  return dir === 1 ? { x: 1 - c.y - c.h, y: c.x, w: c.h, h: c.w } : { x: c.y, y: 1 - c.x - c.w, w: c.h, h: c.w };
}

type Corner = "nw" | "ne" | "sw" | "se";

/** Crop and rotate a photo: a frame with corner handles, from the pointer or the keyboard. */
export function CropEditor({ photo, onDone, onCancel }: { photo: TrayPhoto; onDone: (crop: Crop, turns: number) => void; onCancel: () => void }) {
  const [turns, setTurns] = useState(photo.turns);
  const [crop, setCrop] = useState<Crop>(photo.crop);
  const [preview, setPreview] = useState<{ url: string; width: number; height: number } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let url: string | null = null;
    let live = true;
    turnedPreview(photo.file, turns).then(
      (p) => {
        url = p.url;
        if (live) setPreview(p);
        else URL.revokeObjectURL(p.url);
      },
      () => onCancel(),
    );
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [photo.file, turns, onCancel]);

  useLayoutEffect(() => {
    if (!preview || !area.current) return;
    const r = area.current.getBoundingClientRect();
    const scale = Math.min(r.width / preview.width, r.height / preview.height);
    setBox({ w: preview.width * scale, h: preview.height * scale });
  }, [preview]);

  useEffect(() => {
    frame.current?.focus();
  }, []);

  const move = (dx: number, dy: number) =>
    setCrop((c) => ({ ...c, x: clamp(c.x + dx, 0, 1 - c.w), y: clamp(c.y + dy, 0, 1 - c.h) }));

  const resize = (corner: Corner, dx: number, dy: number) =>
    setCrop((c) => {
      let { x, y, w, h } = c;
      if (corner.includes("w")) {
        const nx = clamp(x + dx, 0, x + w - MIN);
        w += x - nx;
        x = nx;
      } else w = clamp(w + dx, MIN, 1 - x);
      if (corner.includes("n")) {
        const ny = clamp(y + dy, 0, y + h - MIN);
        h += y - ny;
        y = ny;
      } else h = clamp(h + dy, MIN, 1 - y);
      return { x, y, w, h };
    });

  const keyStep = (e: React.KeyboardEvent) => (e.shiftKey ? 0.1 : 0.02);
  const arrows = (e: React.KeyboardEvent, fn: (dx: number, dy: number) => void) => {
    const s = keyStep(e);
    const d: Record<string, [number, number]> = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] };
    if (d[e.key]) {
      e.preventDefault();
      fn(...d[e.key]);
    }
  };

  const drag = (e: React.PointerEvent, fn: (dx: number, dy: number) => void) => {
    e.preventDefault();
    e.stopPropagation();
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    let lastX = e.clientX;
    let lastY = e.clientY;
    const onMove = (ev: PointerEvent) => {
      if (!box.w) return;
      fn((ev.clientX - lastX) / box.w, (ev.clientY - lastY) / box.h);
      lastX = ev.clientX;
      lastY = ev.clientY;
    };
    const onUp = () => {
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerup", onUp);
    };
    target.addEventListener("pointermove", onMove);
    target.addEventListener("pointerup", onUp);
  };

  const rotate = (dir: 1 | -1) => {
    setTurns((t) => (t + dir + 4) % 4);
    setCrop((c) => turnCrop(c, dir));
  };

  return (
    <div
      className="tutor-overlay"
      role="group"
      aria-label="Crop and turn the photo"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onCancel();
        }
      }}
    >
      <div ref={area} className="tutor-crop-area">
        {preview ? (
          <div className="relative" style={{ width: box.w, height: box.h }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a local object URL */}
            <img src={preview.url} alt="The photo, to crop" className="block h-full w-full select-none" draggable={false} />
            <div
              ref={frame}
              tabIndex={0}
              role="group"
              aria-label="Crop frame. Arrow keys move it; Shift moves further."
              className="tutor-crop-frame"
              style={{ left: crop.x * box.w, top: crop.y * box.h, width: crop.w * box.w, height: crop.h * box.h }}
              onKeyDown={(e) => arrows(e, move)}
              onPointerDown={(e) => drag(e, move)}
            >
              {(["nw", "ne", "sw", "se"] as Corner[]).map((corner) => (
                <span
                  key={corner}
                  tabIndex={0}
                  role="button"
                  aria-label={`${{ nw: "Top left", ne: "Top right", sw: "Bottom left", se: "Bottom right" }[corner]} corner. Arrow keys resize.`}
                  className={`tutor-crop-handle tutor-crop-${corner}`}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    arrows(e, (dx, dy) => resize(corner, dx, dy));
                  }}
                  onPointerDown={(e) => drag(e, (dx, dy) => resize(corner, dx, dy))}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
      <div className="tutor-overlay-actions flex-wrap">
        <Button size="small" onClick={() => rotate(-1)}>
          Rotate left
        </Button>
        <Button size="small" onClick={() => rotate(1)}>
          Rotate right
        </Button>
        <Button
          size="small"
          variant="tertiary"
          onClick={() => {
            setTurns(0);
            setCrop(FULL);
          }}
        >
          Reset
        </Button>
        <span className="flex-1" />
        <Button size="small" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" size="small" chevron={false} onClick={() => onDone(crop, turns)}>
          Done
        </Button>
      </div>
    </div>
  );
}

/** A sent photo, larger, inside the panel. */
export function PhotoViewer({ url, onClose }: { url: string; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus(), []);
  return (
    <div
      className="tutor-overlay"
      role="group"
      aria-label="Photo"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="tutor-crop-area">
        {/* eslint-disable-next-line @next/next/no-img-element -- a private photo behind sign-in */}
        <img src={url} alt="A photo of your working" className="max-h-full max-w-full object-contain" />
      </div>
      <div className="tutor-overlay-actions justify-end">
        <button ref={close} type="button" className="button button-secondary button-small" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
