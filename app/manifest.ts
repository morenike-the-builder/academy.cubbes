import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cubbes Academy", short_name: "Academy", description: "Free courses for students and recent graduates.",
    id: "/", start_url: "/home", scope: "/", display: "standalone", background_color: "#FFFFFF", theme_color: "#2463EB", lang: "en-NG",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
