import { ImageResponse } from "next/og";
import { Mark } from "@/components/theme/mark";

/**
 * The app's icons, drawn at build time: a favicon, the two sizes the
 * manifest asks for, and a maskable one with room to be cropped.
 */
export function generateImageMetadata() {
  return [
    { id: "32", size: { width: 32, height: 32 }, contentType: "image/png" },
    { id: "192", size: { width: 192, height: 192 }, contentType: "image/png" },
    { id: "512", size: { width: 512, height: 512 }, contentType: "image/png" },
    { id: "maskable", size: { width: 512, height: 512 }, contentType: "image/png" },
  ];
}

export default async function Icon({ id }: { id: Promise<string> }) {
  const which = await id;
  const size = which === "maskable" ? 512 : Number(which);
  return new ImageResponse(<Mark size={size} inset={which === "maskable" ? 0.28 : 0.18} />, {
    width: size,
    height: size,
  });
}
