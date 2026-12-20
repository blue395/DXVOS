import type { MetadataRoute } from "next";

// What a phone uses for "Add to Home Screen" / "Install app" (Blue, 2026-12-20): the D-X logo.
// Maskable icons are full green squares with the logo inside the safe zone, so whatever shape the
// phone cuts (circle, squircle, rounded square) never clips "D-X".
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "DXV OS",
    short_name: "DXV OS",
    description: "Diversity X Ventures: angel syndicate platform and learning.",
    start_url: "/",
    display: "standalone",
    background_color: "#1a3c35",
    theme_color: "#1a3c35",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
