import type { MetadataRoute } from "next";

// Lets people install BELONG on their phone or computer from the browser.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BELONG",
    short_name: "BELONG",
    description: "Build a life that matters.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#030014",
    theme_color: "#030014",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
