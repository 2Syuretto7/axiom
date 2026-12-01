import type { MetadataRoute } from "next";
import { palette } from "@/lib/design/palette";

/**
 * The web app manifest: what lets Axiom be added to a home screen or dock
 * and open in a window of its own, dark like the app.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Axiom",
    short_name: "Axiom",
    description:
      "A personal university for mathematics and philosophy, from counting to graduate level.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: palette.gray900,
    theme_color: palette.gray900,
    categories: ["education"],
    icons: [
      { src: "/icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
