// Photos are prepared in the browser before upload: decoded the right way up, cropped and
// turned as the learner chose, scaled to what the model can use, and saved as JPEG.

export const MAX_PHOTOS = 6;
const LONG_EDGE = 2576;
const MAX_TOKENS = 4784;
const MAX_BYTES = 4 * 1024 * 1024;

export const PHOTO_WORDS = {
  cannotDecode: "This photo can’t be read here. Save it as a JPEG and try again.",
  tooLarge: "This photo is too large. Crop it to the working and try again.",
  limit: "Send these 6 first, then add more.",
};

/** A crop as fractions of the turned image: left, top, width, height. */
export type Crop = { x: number; y: number; w: number; h: number };
export const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };

export type TrayPhoto = {
  id: string;
  file: Blob;
  preview: string;
  crop: Crop;
  /** Quarter turns clockwise. */
  turns: number;
};

const tokens = (w: number, h: number) => Math.ceil(w / 28) * Math.ceil(h / 28);

/** The largest size within 2,576 px on the long edge and 4,784 visual tokens. */
export function fitSize(width: number, height: number): { width: number; height: number } {
  let scale = Math.min(1, LONG_EDGE / Math.max(width, height));
  let w = Math.round(width * scale);
  let h = Math.round(height * scale);
  if (tokens(w, h) > MAX_TOKENS) {
    scale *= Math.sqrt(MAX_TOKENS / tokens(w, h));
    w = Math.floor(width * scale);
    h = Math.floor(height * scale);
    while (tokens(w, h) > MAX_TOKENS) {
      scale *= 0.995;
      w = Math.floor(width * scale);
      h = Math.floor(height * scale);
    }
  }
  return { width: Math.max(1, w), height: Math.max(1, h) };
}

export async function decode(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(PHOTO_WORDS.cannotDecode);
  }
}

/** Draws the bitmap turned by `turns` quarter turns, onto a new canvas. */
function turned(bitmap: ImageBitmap, turns: number): HTMLCanvasElement {
  const t = ((turns % 4) + 4) % 4;
  const canvas = document.createElement("canvas");
  canvas.width = t % 2 ? bitmap.height : bitmap.width;
  canvas.height = t % 2 ? bitmap.width : bitmap.height;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((t * Math.PI) / 2);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  return canvas;
}

/** The prepared JPEG for upload. */
export async function prepare(photo: TrayPhoto): Promise<Blob> {
  const bitmap = await decode(photo.file);
  const full = turned(bitmap, photo.turns);
  bitmap.close();
  const sx = Math.round(photo.crop.x * full.width);
  const sy = Math.round(photo.crop.y * full.height);
  const sw = Math.max(1, Math.round(photo.crop.w * full.width));
  const sh = Math.max(1, Math.round(photo.crop.h * full.height));
  const size = fitSize(sw, sh);
  const out = document.createElement("canvas");
  out.width = size.width;
  out.height = size.height;
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(full, sx, sy, sw, sh, 0, 0, size.width, size.height);
  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error(PHOTO_WORDS.cannotDecode);
  if (blob.size > MAX_BYTES) throw new Error(PHOTO_WORDS.tooLarge);
  return blob;
}

/** A turned, uncropped preview, for the crop editor. */
export async function turnedPreview(file: Blob, turns: number): Promise<{ url: string; width: number; height: number }> {
  const bitmap = await decode(file);
  const canvas = turned(bitmap, turns);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error(PHOTO_WORDS.cannotDecode);
  return { url: URL.createObjectURL(blob), width: canvas.width, height: canvas.height };
}

let counter = 0;
export function trayPhoto(file: Blob): TrayPhoto {
  counter += 1;
  return { id: `p${Date.now().toString(36)}${counter}`, file, preview: URL.createObjectURL(file), crop: FULL, turns: 0 };
}
