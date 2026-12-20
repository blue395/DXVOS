import type { MetadataRoute } from "next";

// What a phone uses for "Add to Home Screen" / "Install app" (Blue, 2026-12-20): the D-X logo.
// Maskable icons are full green squares with the logo inside the safe zone, so whatever shape the
// phone cuts (circle, squircle, rounded square) never clips "D-X".
// Bump ICON_VERSION when the icons change: phones cache icons by address, so a new address makes
// them fetch the new ones (Blue saw the old placeholder on a phone that had visited before).
const ICON_VERSION = "dx1";

export default function manifest(): MetadataRoute.Manifest {
  const v = (path: string) => `${path}?v=${ICON_VERSION}`;
  return {
    id: "/",
    name: "DXV OS",
    short_name: "DXV OS",
    description: "Diversity X Ventures: angel syndicate platform and learning.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#1a3c35",
    theme_color: "#1a3c35",
    icons: [
      { src: v("/brand/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: v("/brand/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: v("/brand/icon-maskable-192.png"), sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: v("/brand/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
